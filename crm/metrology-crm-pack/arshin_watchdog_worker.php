<?php
/**
 * Metrology CRM — Background Arshin Watchdog Worker
 * 
 * Автоматический мониторинг публикации поверок в ФГИС «АРШИН» (ФГИС ГОСТ).
 * Опрашивает API Аршина по точной паре «ГРСИ + заводской номер» в активных заявках.
 * При обнаружении опубликованной поверки автоматически:
 * 1. Сохраняет ID записи, ссылку на свидетельство и дату очередной поверки в карточке прибора.
 * 2. Создаёт уведомление для ответственного менеджера.
 * 3. Не создаёт повторное уведомление для уже найденной записи.
 */

require_once __DIR__ . '/cabinet_arshin.php';
if (php_sapi_name() === 'cli' && basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    require_once __DIR__ . '/db_config.php';
}

function cleanArshinStr($s) {
    if (!is_string($s)) return '';
    $s = str_replace(["\xE2\x80\x8B", "\xEF\xBB\xBF", "\u200b", "\ufeff", "￼"], '', $s);
    return trim($s);
}

function normalizeArshinIdentifier($value) {
    $value = mb_strtolower(cleanArshinStr((string)$value), 'UTF-8');
    return preg_replace('/[\s\p{Z}\-_‐‑‒–—№#]+/u', '', $value);
}

function isCurrentYearArshinDate($value, $year = null) {
    $value = trim((string)$value);
    if ($value === '') return false;
    $timezone = new DateTimeZone('Europe/Moscow');
    try {
        $date = new DateTimeImmutable($value, $timezone);
    } catch (Exception $e) {
        return false;
    }
    $targetYear = $year === null ? (int)(new DateTimeImmutable('now', $timezone))->format('Y') : (int)$year;
    return (int)$date->setTimezone($timezone)->format('Y') === $targetYear;
}

function getArshinDeviceScanPriority($device, $now) {
    $serial = cleanArshinStr((string)($device['factoryNumber'] ?? $device['serial'] ?? $device['serialNumber'] ?? $device['serial_number'] ?? ''));
    $regNumber = trim((string)($device['regNumber'] ?? $device['gosreestr'] ?? $device['grsiNumber'] ?? $device['reg_number'] ?? ''));
    if ($serial === '' || $regNumber === '' || in_array(mb_strtolower($serial), ['б/н', 'бн', '—', '-', 'б/номер']) || in_array(mb_strtolower($regNumber), ['б/н', 'бн', '—', '-', 'б/номер'])) return 3;

    $pairKey = hash('sha256', json_encode([$regNumber, $serial]));
    $samePair = hash_equals((string)($device['arshin_pair_key'] ?? ''), $pairKey);
    if (!$samePair) return 0;

    $storedArshinDate = $device['arshin_date'] ?? $device['arshin_baseline_date'] ?? $device['dateLast'] ?? '';


    $nextCheck = strtotime((string)($device['arshin_next_check_at'] ?? ''));
    return $nextCheck !== false && $nextCheck > $now ? 2 : 1;
}

function getArshinOrderScanPriority($order, $now) {
    $devices = json_decode((string)($order['devices_json'] ?? ''), true);
    if (!is_array($devices)) return 3;
    $priority = 3;
    foreach ($devices as $device) {
        if (!is_array($device)) continue;
        $priority = min($priority, getArshinDeviceScanPriority($device, $now));
        if ($priority === 0) break;
    }
    return $priority;
}

function fetchArshinVriItems($url) {
    $response = false;
    $httpCode = 0;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_USERAGENT => 'Mozilla/5.0 Alira CRM Arshin Watchdog',
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 12,
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $response = curl_exec($ch);
        $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_errno($ch);
        curl_close($ch);
        if ($curlError !== 0 || $httpCode < 200 || $httpCode >= 300) return ['ok' => false, 'items' => []];
    } else {
        $context = stream_context_create(['http' => [
            'method' => 'GET',
            'header' => "User-Agent: Mozilla/5.0 Alira CRM Arshin Watchdog\r\n",
            'timeout' => 12,
            'ignore_errors' => true,
        ]]);
        $response = @file_get_contents($url, false, $context);
        $statusLine = isset($http_response_header[0]) ? $http_response_header[0] : '';
        if ($response === false || !preg_match('/\s2\d\d\s/', $statusLine)) return ['ok' => false, 'items' => []];
    }

    $data = json_decode((string)$response, true);
    if (!is_array($data) || !isset($data['result']) || !is_array($data['result'])) return ['ok' => false, 'items' => []];
    $items = $data['result']['items'] ?? [];
    return ['ok' => true, 'items' => is_array($items) ? $items : []];
}

function queryArshinForPair($serial, $regNumber) {
    $serial = cleanArshinStr((string)$serial);
    $regNumber = cleanArshinStr((string)$regNumber);
    $lookup = cabinetArshinLookup($regNumber, $serial);
    if ($lookup['status'] !== 'found') {
        return ['status' => ['invalid'=>'missing_data','missing'=>'not_found'][$lookup['status']] ?? $lookup['status'], 'match' => null];
    }
    return ['status'=>'found','match'=>[
        'vri_id'=>$lookup['recordId'], 'org_title'=>$lookup['provider'],
        'mit_number'=>$regNumber, 'mi_number'=>$serial,
        'verification_date'=>$lookup['date'], 'valid_date'=>$lookup['due'],
        'result_docnum'=>$lookup['certificate'], 'applicability'=>!$lookup['unsuitable'],
    ]];
}

function checkArshinForSerial($serial, $type = '', $regNumber = '') {
    $result = queryArshinForPair($serial, $regNumber);
    return $result['status'] === 'found' ? $result['match'] : null;
}

function runArshinWatchdog($db, $targetOrderId = null, $limit = 20) {
    $stats = [
        'checked_orders' => 0,
        'checked_devices' => 0,
        'found_records' => 0,
        'notifications_sent' => 0,
        'orders_updated' => 0,
        'skipped' => 0,
        'details' => []
    ];
    $lockAcquired = false;

    try {
        // MySQL advisory lock prevents overlapping cron/API runs. Local SQLite mode
        // remains usable for manual checks without a MySQL-specific function.
        if ($db->getAttribute(PDO::ATTR_DRIVER_NAME) === 'mysql') {
            $lock = $db->query("SELECT GET_LOCK('alira_arshin_watchdog', 0)")->fetchColumn();
            if ((int)$lock !== 1) {
                $stats['skipped'] = 1;
                $stats['message'] = 'Another Arshin check is already running.';
                return $stats;
            }
            $lockAcquired = true;
        }
        $safeLimit = max(1, min((int)$limit, 50));

        if ($targetOrderId !== null) {
            $stmt = $db->prepare("SELECT * FROM orders WHERE (id = ? OR js_id = ?) AND is_deleted = 0 LIMIT 1");
            $stmt->execute([$targetOrderId, $targetOrderId]);
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
        } else {
            // Scan every active order, but cap actual FGIS requests per run. Per-device
            // next-check timestamps let later orders progress without hammering FGIS.
            $stmt = $db->query("SELECT * FROM orders WHERE status IN ('work', 'processing') AND is_deleted = 0 ORDER BY updated_at ASC, id ASC");
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }

        if (empty($orders)) {
            return $stats;
        }

        if ($targetOrderId === null) {
            foreach ($orders as $index => $order) {
                $orders[$index]['_arshin_scan_priority'] = getArshinOrderScanPriority($order, time());
            }
            usort($orders, function($a, $b) {
                $priorityCompare = ($a['_arshin_scan_priority'] ?? 3) <=> ($b['_arshin_scan_priority'] ?? 3);
                if ($priorityCompare !== 0) return $priorityCompare;
                $aTime = strtotime((string)($a['updated_at'] ?? '')) ?: 0;
                $bTime = strtotime((string)($b['updated_at'] ?? '')) ?: 0;
                if ($aTime !== $bTime) return $aTime <=> $bTime;
                return (int)($a['id'] ?? 0) <=> (int)($b['id'] ?? 0);
            });
        }

        $notifExistsStmt = $db->prepare("SELECT id FROM notifications WHERE type = 'arshin_ready' AND (user_id <=> ?) AND link_url = ? LIMIT 1");
        $notifStmt = $db->prepare("INSERT INTO notifications (user_id, task_id, type, title, message, link_url, is_read, created_at) VALUES (?, NULL, 'arshin_ready', ?, ?, ?, 0, NOW())");
        $updateOrderStmt = $db->prepare("UPDATE orders SET devices_json = ? WHERE id = ? AND devices_json = ?");
        $updateInternalStateStmt = $db->prepare("UPDATE orders SET devices_json = ?, updated_at = updated_at WHERE id = ? AND devices_json = ?");
        $now = time();
        $stopBatch = false;

        foreach ($orders as $order) {
            $rawDevices = $order['devices_json'] ?? '';
            $devices = json_decode($rawDevices, true);
            if (!is_array($devices) || empty($devices)) {
                continue;
            }

            $orderChanged = false;
            $orderHasNewResult = false;
            $orderChecked = false;
            $deviceIndexes = array_keys($devices);
            usort($deviceIndexes, function($a, $b) use ($devices, $now) {
                $priorityCompare = getArshinDeviceScanPriority($devices[$a], $now) <=> getArshinDeviceScanPriority($devices[$b], $now);
                return $priorityCompare !== 0 ? $priorityCompare : $a <=> $b;
            });

            foreach ($deviceIndexes as $deviceIndex) {
                $device = &$devices[$deviceIndex];
                if (!is_array($device)) continue;
                $serial = cleanArshinStr((string)($device['factoryNumber'] ?? $device['serial'] ?? $device['serialNumber'] ?? $device['serial_number'] ?? ''));
                $regNumber = trim((string)($device['regNumber'] ?? $device['gosreestr'] ?? $device['grsiNumber'] ?? $device['reg_number'] ?? ''));
                $serialMissing = $serial === '' || in_array(mb_strtolower($serial), ['б/н', 'бн', '—', '-', 'б/номер']);
                $regMissing = $regNumber === '' || in_array(mb_strtolower($regNumber), ['б/н', 'бн', '—', '-', 'б/номер']);

                if ($serialMissing || $regMissing) {
                    if (!empty($device['arshin_pair_key'])) {
                        unset($device['arshin_verified'], $device['vri_id'], $device['arshin_url'], $device['arshin_doc_num'], $device['arshin_org'], $device['arshin_date'], $device['arshin_valid_date'], $device['applicability']);
                        $device['arshin_status'] = 'needs_data';
                        $device['arshin_pair_key'] = '';
                        $device['arshin_next_check_at'] = null;
                        $orderChanged = true;
                    }
                    continue;
                }

                $pairKey = hash('sha256', json_encode([$regNumber, $serial]));
                $samePair = hash_equals((string)($device['arshin_pair_key'] ?? ''), $pairKey);
                $samePair = $samePair || ((string)($device['arshin_registry_number'] ?? '') === $regNumber && (string)($device['arshin_factory_number'] ?? '') === $serial && !empty($device['arshin_pair_key']));
                $storedArshinDate = $device['arshin_date'] ?? $device['arshin_baseline_date'] ?? $device['dateLast'] ?? '';
                $nextCheck = $samePair ? strtotime((string)($device['arshin_next_check_at'] ?? '')) : false;
                if ($targetOrderId === null && $samePair && $nextCheck !== false && $nextCheck > $now) continue;

                $previousVriId = $samePair ? (string)($device['vri_id'] ?? '') : '';
                $wasVerified = $samePair && !empty($device['arshin_verified']);
                if (!$samePair) {
                    unset($device['arshin_verified'], $device['vri_id'], $device['arshin_url'], $device['arshin_doc_num'], $device['arshin_org'], $device['arshin_date'], $device['arshin_valid_date'], $device['applicability']);
                    unset($device['arshin_baseline_vri_id'], $device['arshin_baseline_date'], $device['arshin_last_seen_vri_id'], $device['arshin_notified_vri_id']);
                    $device['arshin_pair_key'] = $pairKey;
                }

                $orderChecked = true;
                $stats['checked_devices']++;
                $lookup = queryArshinForPair($serial, $regNumber);
                $device['arshin_pair_key'] = $pairKey;
                $device['arshin_registry_number'] = $regNumber;
                $device['arshin_factory_number'] = $serial;
                $device['arshin_checked_at'] = date('c');
                $orderChanged = true;

                if ($lookup['status'] === 'found' && !empty($lookup['match']['vri_id'])) {
                    $match = $lookup['match'];
                    $matchDate = strtotime((string)($match['verification_date'] ?? ''));
                    $baselineId = (string)($device['arshin_baseline_vri_id'] ?? ($wasVerified ? $previousVriId : ''));
                    $originalBaselineId = $baselineId;
                    $originalBaselineDate = (string)($device['arshin_baseline_date'] ?? '');
                    $baselineDate = strtotime((string)($device['arshin_baseline_date'] ?? ''));
                    if ($baselineId !== '') {
                        $isNewRecord = $baselineId !== (string)$match['vri_id'] && ($baselineDate === false || $matchDate === false || $matchDate >= $baselineDate);
                    } else {
                        // First observation is a baseline unless the verification date
                        // is on/after the latest order edit (typically device entry).
                        // This avoids alerting on old Arshin history for newly added devices.
                        $orderEditedAt = strtotime((string)($order['created_at'] ?? $order['updated_at'] ?? ''));
                        $orderEditedDay = $orderEditedAt !== false ? strtotime(date('Y-m-d', $orderEditedAt)) : false;
                        $matchDay = $matchDate !== false ? strtotime(date('Y-m-d', $matchDate)) : false;
                        $isNewRecord = $orderEditedDay !== false && $matchDay !== false && $matchDay >= $orderEditedDay;
                        if (!$isNewRecord) $baselineId = (string)$match['vri_id'];
                    }

                    $device['arshin_baseline_vri_id'] = $isNewRecord ? (string)$match['vri_id'] : $baselineId;
                    $device['arshin_baseline_date'] = (string)($match['verification_date'] ?? '');
                    $device['arshin_last_seen_vri_id'] = (string)$match['vri_id'];
                    $device['arshin_date'] = $match['verification_date'];
                    $device['arshin_valid_date'] = $match['valid_date'];
                    $device['applicability'] = $match['applicability'];
                    $device['arshin_url'] = 'https://fgis.gost.ru/fundmetrology/cm/results/' . rawurlencode((string)$match['vri_id']);
                    $device['vri_id'] = $match['vri_id'];
                    if (!$isNewRecord) {
                        $alreadyConfirmed = $wasVerified && $previousVriId === (string)$match['vri_id'];
                        $device['arshin_status'] = $alreadyConfirmed ? 'found' : 'baseline';
                        $device['arshin_next_check_at'] = date('c', $now + ($alreadyConfirmed ? 86400 : 900));
                    } else {
                        $stats['found_records']++;
                        $orderHasNewResult = true;
                        $device['arshin_verified'] = true;
                        $device['arshin_status'] = 'found';
                        $device['arshin_next_check_at'] = date('c', $now + 86400);
                        $device['vri_id'] = $match['vri_id'];
                        $device['arshin_url'] = 'https://fgis.gost.ru/fundmetrology/cm/results/' . rawurlencode((string)$match['vri_id']);
                        $device['arshin_doc_num'] = $match['result_docnum'];
                        $device['arshin_org'] = $match['org_title'];
                        $device['arshin_date'] = $match['verification_date'];
                        $device['arshin_valid_date'] = $match['valid_date'];
                        $device['applicability'] = $match['applicability'];
                        if (!empty($match['verification_date'])) $device['dateLast'] = $match['verification_date'];
                        if (!$match['applicability']) $device['dateNext'] = '';
                        elseif (!empty($match['valid_date'])) $device['dateNext'] = $match['valid_date'];

                        $assignee = $order['assignee_id'] ?? null;
                        $deviceName = cleanArshinStr((string)($device['name'] ?? 'Прибор'));
                        $orderReference = cleanArshinStr((string)($order['js_id'] ?? $order['id'] ?? ''));
                        $notifTitle = "Запись в АРШИН · заявка {$orderReference}";
                        $messageParts = ["{$deviceName} · зав. № {$serial} · ГРСИ {$regNumber}"];
                        if (!empty($match['result_docnum'])) $messageParts[] = 'Свидетельство: ' . $match['result_docnum'];
                        if (!empty($match['verification_date'])) $messageParts[] = 'Поверка: ' . $match['verification_date'];
                        if (!empty($match['valid_date'])) $messageParts[] = 'Действует до: ' . $match['valid_date'];
                        if (!empty($match['org_title'])) $messageParts[] = 'Поверитель: ' . $match['org_title'];
                        $notifMsg = implode("\n", $messageParts);
                        $arshinUrl = $device['arshin_url'];

                        $alreadyNotified = (string)($device['arshin_notified_vri_id'] ?? '') === (string)$match['vri_id'];
                        $notificationRecorded = $alreadyNotified;
                        if (!$alreadyNotified) {
                            try {
                                $notifExistsStmt->execute([$assignee, $arshinUrl]);
                                if (!$notifExistsStmt->fetchColumn()) {
                                    $notifStmt->execute([$assignee, $notifTitle, $notifMsg, $arshinUrl]);
                                    $stats['notifications_sent']++;
                                }
                                $notificationRecorded = true;
                                $device['arshin_notified_vri_id'] = (string)$match['vri_id'];
                            } catch (Exception $e) {
                                error_log('Watchdog notification error: ' . $e->getMessage());
                            }
                        }

                        if (!$notificationRecorded) {
                            $device['arshin_baseline_vri_id'] = $originalBaselineId;
                            $device['arshin_baseline_date'] = $originalBaselineDate;
                            $device['arshin_status'] = 'notification_retry';
                            $device['arshin_next_check_at'] = date('c', $now + 300);
                            $orderHasNewResult = false;
                        }

                        $stats['details'][] = [
                            'order_id' => $order['id'],
                            'device' => $deviceName,
                            'serial' => $serial,
                            'vri_id' => $match['vri_id'],
                            'doc_num' => $match['result_docnum']
                        ];
                    }
                } elseif ($lookup['status'] === 'ambiguous') {
                    $device['arshin_status'] = 'ambiguous';
                    $device['arshin_next_check_at'] = date('c', $now + 900);
                } elseif ($lookup['status'] === 'missing_data') {
                    $device['arshin_status'] = 'needs_data';
                    $device['arshin_next_check_at'] = date('c', $now + 86400);
                } elseif ($lookup['status'] === 'unavailable') {
                    $device['arshin_status'] = 'unavailable';
                    $device['arshin_next_check_at'] = date('c', $now + 300);
                } else {
                    $device['arshin_status'] = 'pending';
                    $device['arshin_next_check_at'] = date('c', $now + 900);
                }

                usleep(250000);
                if ($stats['checked_devices'] >= $safeLimit) {
                    $stopBatch = true;
                    break;
                }
            }
            unset($device);

            if ($orderChanged) {
                $stats['orders_updated']++;
                $newJson = json_encode($devices, JSON_UNESCAPED_UNICODE);
                if ($orderHasNewResult) $updateOrderStmt->execute([$newJson, $order['id'], $rawDevices]);
                else $updateInternalStateStmt->execute([$newJson, $order['id'], $rawDevices]);
            }
            if ($stopBatch) break;
            if ($orderChecked) $stats['checked_orders']++;
        }
    } catch (Exception $e) {
        error_log('Arshin Watchdog execution error: ' . $e->getMessage());
        $stats['error'] = $e->getMessage();
    } finally {
        if ($lockAcquired) {
            try { $db->query("SELECT RELEASE_LOCK('alira_arshin_watchdog')"); } catch (Exception $e) {}
        }
    }

    return $stats;
}

// Если запущен напрямую из консоли (cron)
if (php_sapi_name() === 'cli' && basename(__FILE__) === basename($_SERVER['SCRIPT_FILENAME'] ?? '')) {
    echo "[" . date('Y-m-d H:i:s') . "] Starting Arshin Watchdog...\n";
    $db = getDB();
    $res = runArshinWatchdog($db);
    echo "[" . date('Y-m-d H:i:s') . "] Completed. Stats:\n";
    echo json_encode($res, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT) . "\n";
}
