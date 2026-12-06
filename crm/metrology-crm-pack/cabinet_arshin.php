<?php
function cabinetArshinDate($value): string {
    if(!is_string($value))return '';
    if(preg_match('/^(\d{2})\.(\d{2})\.(\d{4})$/D',$value,$m))$value="$m[3]-$m[2]-$m[1]";
    $date=substr($value,0,10);
    return preg_match('/^\d{4}-\d{2}-\d{2}$/D',$date)&&checkdate((int)substr($date,5,2),(int)substr($date,8,2),(int)substr($date,0,4))?$date:'';
}
function cabinetArshinMatch(array $items,string $registry,string $serial): array {
    $matches=array_values(array_filter($items,fn($r)=>trim((string)($r['mi_number']??''))===$serial&&trim((string)($r['mit_number']??''))===$registry&&cabinetArshinDate($r['verification_date']??null)&&preg_match('/^[\w.-]+$/D',(string)($r['vri_id']??''))));
    usort($matches,fn($a,$b)=>strcmp(cabinetArshinDate($b['verification_date']),cabinetArshinDate($a['verification_date'])));
    if(!$matches)return ['status'=>'missing'];
    $r=$matches[0];$date=cabinetArshinDate($r['verification_date']);
    foreach($matches as $other)if($other['vri_id']!==$r['vri_id']&&cabinetArshinDate($other['verification_date'])===$date)return ['status'=>'ambiguous'];
    $app=$r['applicability']??null;
    if(!in_array($app,[true,false,'true','false'],true))return ['status'=>'unavailable'];
    $unsuitable=in_array($app,[false,'false'],true);
    $due=$unsuitable?'':cabinetArshinDate($r['valid_date']??null);
    if(!$unsuitable&&(!$due||$due<$date))return ['status'=>'unavailable'];
    return ['status'=>'found','due'=>$due,'date'=>$date,'unsuitable'=>$unsuitable,'provider'=>(string)($r['org_title']??''),'recordId'=>(string)$r['vri_id'],'certificate'=>(string)($r['result_docnum']??''),'url'=>'https://fgis.gost.ru/fundmetrology/cm/results/'.rawurlencode($r['vri_id'])];
}
function cabinetArshinLookup(string $registry,string $serial): array {
    if(!preg_match('/^\d{1,10}-\d{2,4}$/D',$registry)||!$serial||strlen($serial)>100)return ['status'=>'invalid'];
    $url='https://fgis.gost.ru/fundmetrology/eapi/vri?'.http_build_query(['mi_number'=>$serial,'mit_number'=>$registry,'rows'=>100,'sort'=>'verification_date desc']);
    $raw=@file_get_contents($url,false,stream_context_create(['http'=>['timeout'=>10,'follow_location'=>0,'user_agent'=>'ALIRA-Cabinet/1.0 (verification registry lookup)'],'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]),0,2000000);
    $data=$raw?json_decode($raw,true):null;
    if(!is_array($data['result']['items']??null))return ['status'=>'unavailable'];
    return cabinetArshinMatch($data['result']['items'],$registry,$serial);
}
function cabinetArshinApply(array $snapshot,array $result): array {
    $snapshot['arshinStatus']=$result['status'];$snapshot['arshinCheckedAt']=gmdate('c');
    if($result['status']==='found'&&($result['date']>=($snapshot['last']??''))){
        $snapshot['due']=$result['due'];$snapshot['dueSource']='arshin';$snapshot['last']=$result['date'];$snapshot['arshinUrl']=$result['url'];
        $snapshot['records']=[['date'=>$result['date'],'due'=>$result['due'],'provider'=>$result['provider'],'result'=>$result['unsuitable']?'Not suitable':'Suitable','certificate'=>'']];
    }
    return $snapshot;
}

