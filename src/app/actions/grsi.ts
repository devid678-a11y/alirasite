"use server";

import * as cheerio from "cheerio";

export interface GrsiSearchParams {
  q?: string;
  f_name?: string;
  f_gosnum?: string;
  f_vendor?: string;
  f_categ_name?: string;
  f_year_from?: string;
  f_year_to?: string;
  page?: number;
}

export interface ArshinVerificationRecord {
  id: string;
  serial: string;
  registry: string;
  title: string;
  designation: string;
  modification: string;
  manufactureYear: string;
  verificationDate: string;
  validDate: string;
  certificateNumber: string;
  organization: string;
  signCipher: string;
  owner: string;
  verificationType: string;
  documentName: string;
  passportMark: string;
  instrumentMark: string;
  verificationStandards: string;
  verificationInstruments: string;
  additionalInfo: string;
  applicability: boolean | string | null;
  url: string;
}

function normalizeArshinDate(value: unknown) {
  if (typeof value !== "string") return "";
  const dayFirst = value.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (dayFirst) return `${dayFirst[3]}-${dayFirst[2]}-${dayFirst[1]}`;
  return value.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? "";
}

function arshinText(record: Record<string, unknown>, ...keys: string[]) {
  const nested = record.mi_info && typeof record.mi_info === "object" && !Array.isArray(record.mi_info)
    ? record.mi_info as Record<string, unknown>
    : null;
  for (const source of nested ? [record, nested] : [record]) {
    for (const key of keys) {
      const value = source[key];
      if (typeof value === "string" || typeof value === "number") {
        const text = String(value).trim();
        if (text) return text;
      }
      if (typeof value === "boolean") return value ? "Да" : "Нет";
      if (Array.isArray(value)) {
        const text = value.map((item) => {
          if (typeof item === "string" || typeof item === "number") return String(item).trim();
          if (item && typeof item === "object") {
            const entry = item as Record<string, unknown>;
            return String(entry.title ?? entry.name ?? entry.number ?? "").trim();
          }
          return "";
        }).filter(Boolean).join("; ");
        if (text) return text;
      }
    }
  }
  return "";
}

export async function searchGrsi(params: GrsiSearchParams) {
  const page = params.page || 1;
  const pageSuffix = page > 1 ? `index_${page}/` : "";
  
  let url = "";
  if (params.q) {
    url = `https://www.pover.ru/spravochnik-sredstv-izmerenij/search/${pageSuffix}?q=${encodeURIComponent(params.q)}`;
  } else {
    const queryParts = [];
    if (params.f_name) queryParts.push(`f_name=${encodeURIComponent(params.f_name)}`);
    if (params.f_gosnum) queryParts.push(`f_gosnum=${encodeURIComponent(params.f_gosnum)}`);
    if (params.f_vendor) queryParts.push(`f_vendor=${encodeURIComponent(params.f_vendor)}`);
    if (params.f_categ_name) queryParts.push(`f_categ_name=${encodeURIComponent(params.f_categ_name)}`);
    
    // Use provided year range or default to last 3 years for "newest" behavior
    queryParts.push(`f_year_from=${params.f_year_from || '1939'}`);
    queryParts.push(`f_year_to=${params.f_year_to || '2026'}`);
    
    url = `https://www.pover.ru/spravochnik-sredstv-izmerenij/${pageSuffix}?${queryParts.join("&")}`;
  }

  console.log("Registry search query URL:", url);

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'ru,en;q=0.9',
        'Cache-Control': 'no-cache'
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch from registry (status: ${res.status})`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);
    const items: any[] = [];

    $('.directory-list-item').each((i, el) => {
      const imgWrap = $(el).find('.wrap-image');
      const detailUrl = imgWrap.attr('href') || '';
      
      // Extract slug from detailUrl (e.g. "85208-22-izmeriteli-urovnya-zvuka-megeon-921")
      let slug = "";
      const urlParts = detailUrl.split('/');
      const cleanParts = urlParts.filter(Boolean);
      if (cleanParts.length > 0) {
        slug = cleanParts[cleanParts.length - 1];
      }

      const imgNode = imgWrap.find('img');
      let image = imgNode.attr('data-src') || imgNode.attr('src') || '';
      if (image && !image.startsWith('http')) {
        image = `https://www.pover.ru${image}`;
      }

      const gosnum = $(el).find('.gosnum').text().trim();
      const year = $(el).find('.year').text().trim();
      const title = $(el).find('.title a').text().trim();
      const vendor = $(el).find('.vendor').text().trim();
      const validity = $(el).find('.validity span').text().trim();

      // Official documents linked from list
      const files: any[] = [];
      $(el).find('.file a').each((j, fileEl) => {
        files.push({
          title: $(fileEl).text().trim(),
          url: $(fileEl).attr('href') || ''
        });
      });

      if (title && slug) {
        items.push({
          slug,
          title,
          image: image || '/product_placeholder.svg',
          gosnum,
          year,
          vendor,
          validity,
          files
        });
      }
    });

    // Parse pagination max page
    let totalPages = 1;
    $('.s-docs-nav-list a').each((i, el) => {
      const txt = $(el).text().trim();
      const num = parseInt(txt);
      if (!isNaN(num) && num > totalPages) {
        totalPages = num;
      }
    });

    return {
      success: true,
      items,
      currentPage: page,
      totalPages
    };
  } catch (err: any) {
    console.error("searchGrsi server action error:", err);
    return {
      success: false,
      error: err.message || "Ошибка подключения к справочнику ГРСИ"
    };
  }
}

export async function searchArshinBySerial(serial: string, registry?: string, filters: { title?: string; organization?: string; designation?: string; page?: number; pageSize?: number; year?: string } = {}) {
  const normalizedSerial = serial.trim().toUpperCase();
  const normalizedRegistry = registry?.trim() ?? "";

  if (normalizedSerial.length > 100) {
    return { success: false as const, items: [], error: "Укажите заводской номер прибора" };
  }
  if (normalizedRegistry && !/^\d{1,10}-\d{2,4}$/.test(normalizedRegistry)) {
    return { success: false as const, items: [], error: "Проверьте номер ГРСИ" };
  }

  const pageSize = [20, 50, 100].includes(filters.pageSize || 0) ? filters.pageSize! : 20;
  const query = new URLSearchParams({
    rows: String(pageSize),
    start: String((Math.max(1, filters.page || 1) - 1) * pageSize),
    sort: "verification_date desc",
  });
  if (filters.year && /^\d{4}$/.test(filters.year)) query.set("year", filters.year);
  if (normalizedSerial) query.set("mi_number", normalizedSerial);
  if (filters.title) query.set("mit_title", filters.title);
  if (filters.organization) query.set("org_title", filters.organization);
  if (filters.designation) query.set("mit_notation", filters.designation);
  if (normalizedRegistry) query.set("mit_number", normalizedRegistry);

  try {
    const fetchYear = async (year: string, offset: number, rows: number) => {
      const params = new URLSearchParams(query);
      params.set("year", year);
      params.set("start", String(offset));
      params.set("rows", String(rows));
      const url = `https://fgis.gost.ru/fundmetrology/eapi/vri?${params}`;
      const options = { signal: AbortSignal.timeout(15000), next: { revalidate: 900 } };
      let response = await fetch(url, options);
      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("retry-after"));
        await new Promise(resolve => setTimeout(resolve, Math.max(5000, Number.isFinite(retryAfter) ? retryAfter * 1000 : 0)));
        response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
      }
      if (!response.ok) throw new Error(`ФГИС «АРШИН» ответила с кодом ${response.status} (год ${year})`);
      const data = await response.json();
      if (!Array.isArray(data.result?.items)) throw new Error("Неожиданный ответ ФГИС «АРШИН»");
      const rawTotal = data.result.count ?? data.result.total;
      const total = rawTotal != null && Number.isFinite(Number(rawTotal)) ? Number(rawTotal) : null;
      return { records: data.result.items as Record<string, unknown>[], total };
    };

    const page = Math.max(1, filters.page || 1);
    let records: Record<string, unknown>[];
    let total: number | null;
    if (filters.year && /^\d{4}$/.test(filters.year)) {
      ({ records, total } = await fetchYear(filters.year, (page - 1) * pageSize, pageSize));
    } else {
      // Arshin defaults to one year when year is omitted. Query each available
      // year explicitly, then paginate the combined, newest-first history.
      const currentYear = new Date().getFullYear();
      const years = Array.from({ length: currentYear - 2010 + 1 }, (_, i) => String(currentYear - i));
      const annual: Array<{ year: string; records: Record<string, unknown>[]; total: number }> = [];
      for (const year of years) {
        if (annual.length) await new Promise(resolve => setTimeout(resolve, 1200));
        const result = await fetchYear(year, 0, pageSize);
        if (result.total === null) throw new Error(`Аршин не вернул количество записей за ${year} год`);
        annual.push({ year, records: result.records, total: result.total });
      }
      total = annual.reduce((sum, entry) => sum + entry.total, 0);
      records = [];
      let skip = (page - 1) * pageSize;
      for (const entry of annual) {
        if (skip >= entry.total) { skip -= entry.total; continue; }
        const take = Math.min(pageSize - records.length, entry.total - skip);
        if (take <= 0) break;
        if (skip + take <= entry.records.length) {
          records.push(...entry.records.slice(skip, skip + take));
        } else {
          const result = await fetchYear(entry.year, skip, take);
          records.push(...result.records);
        }
        skip = 0;
        if (records.length >= pageSize) break;
      }
    }

    const seen = new Set<string>();
    const items: ArshinVerificationRecord[] = records
      .filter((record: Record<string, unknown>) => {
        const recordSerial = String(record.mi_number ?? "").trim().toUpperCase();
        const recordRegistry = String(record.mit_number ?? "").trim();
        return (!normalizedSerial || recordSerial === normalizedSerial) &&
          (!normalizedRegistry || recordRegistry === normalizedRegistry) &&
          /^[\w.-]+$/.test(String(record.vri_id ?? "")) &&
          Boolean(normalizeArshinDate(record.verification_date)) &&
          (!filters.year || normalizeArshinDate(record.verification_date).startsWith(`${filters.year}-`));
      })
      .filter((record: Record<string, unknown>) => {
        const id = String(record.vri_id);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .map((record: Record<string, unknown>) => ({
        id: String(record.vri_id),
        serial: arshinText(record, "mi_number", "number"),
        registry: arshinText(record, "mit_number", "mi_mitnumber"),
        title: arshinText(record, "mit_title", "mi_title", "mi_name", "mi_mititle"),
        designation: arshinText(record, "mit_notation", "mi_notation"),
        modification: arshinText(record, "mi_modification", "mit_modification"),
        manufactureYear: arshinText(record, "mi_year", "year_of_manufacture", "manufacture_year", "year"),
        verificationDate: normalizeArshinDate(record.verification_date),
        validDate: normalizeArshinDate(record.valid_date),
        certificateNumber: arshinText(record, "result_docnum", "doc_num"),
        organization: arshinText(record, "org_title"),
        signCipher: arshinText(record, "sign_cipher", "verification_sign", "sign_code"),
        owner: arshinText(record, "mi_owner_type", "owner_type", "owner"),
        verificationType: arshinText(record, "verification_type", "type_verification", "vri_type"),
        documentName: arshinText(record, "doc_name", "document_name", "verification_document"),
        passportMark: arshinText(record, "mark_passport", "passport_mark", "mark_in_passport"),
        instrumentMark: arshinText(record, "mark_mi", "mark_instrument", "mark_on_mi"),
        verificationStandards: arshinText(record, "verification_standards", "standards", "etalon_means"),
        verificationInstruments: arshinText(record, "verification_instruments", "means_for_verification", "used_means"),
        additionalInfo: arshinText(record, "additional_info", "additional_data", "extra_info"),
        applicability: typeof record.applicability === "boolean" || typeof record.applicability === "string"
          ? record.applicability
          : null,
        url: `https://fgis.gost.ru/fundmetrology/cm/results/${encodeURIComponent(String(record.vri_id))}`,
      }))
      .sort((a, b) => b.verificationDate.localeCompare(a.verificationDate));

    return { success: true as const, items, total, totalPages: Math.max(1, total === null ? (filters.page || 1) + (records.length === pageSize ? 1 : 0) : Math.ceil(total / pageSize)) };
  } catch (error) {
    console.error("Arshin serial search failed:", error);
    return {
      success: false as const,
      items: [],
      error: error instanceof Error ? error.message : "Не удалось выполнить поиск во ФГИС «АРШИН»",
    };
  }
}

export async function getGrsiDetail(slug: string) {
  const url = `https://www.pover.ru/spravochnik-sredstv-izmerenij/${slug}/`;
  console.log("Fetching detailed registry info for:", url);
  
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        'Accept-Language': 'ru,en;q=0.9',
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch detail (status: ${res.status})`);
    }

    const html = await res.text();
    const $ = cheerio.load(html);

    // Title
    const rawTitle = $('.si-title, h1').text().trim() || slug;
    // Extract registry number from title or metadata
    const title = rawTitle.replace(/,?\s*\d{5}-\d{2}\s*$/, "").trim(); // strip the trailing gosnum
    
    // Parse tables
    const specs: Record<string, string> = {};
    const techSpecs: Record<string, string> = {};
    const packageItems: Record<string, string> = {};
    
    let currentSection = "general";

    $('table tr').each((i, el) => {
      const tds = $(el).find('td');
      if (tds.length === 2) {
        const label = $(tds[0]).text().trim();
        const val = $(tds[1]).text().trim();
        
        if (label && val) {
          if (label === "Наименование характеристики" && val === "Значение") {
            currentSection = "technical";
            return;
          }
          if (label === "Наименование" && val === "Количество") {
            currentSection = "package";
            return;
          }
          
          if (currentSection === "general") {
            specs[label] = val;
          } else if (currentSection === "technical") {
            techSpecs[label] = val;
          } else if (currentSection === "package") {
            packageItems[label] = val;
          }
        }
      }
    });

    // Extract document links
    const docs: any[] = [];
    $('a').each((i, el) => {
      const href = $(el).attr('href') || '';
      const text = $(el).text().trim();
      if (href.includes('fgis.gost.ru') || href.endsWith('.pdf')) {
        // Dedup and normalize
        if (!docs.some(d => d.url === href)) {
          let docTitle = text;
          if (docTitle === "скачать") {
            // Traverse up to find some label, or fallback
            docTitle = $(el).parent().text().replace("скачать", "").trim() || "Документ";
          }
          docs.push({
            title: docTitle || "Описание типа / Методика",
            url: href
          });
        }
      }
    });

    // Image resolution
    let image = $('.si-img img, .main-image img').attr('src') || '';
    if (!image) {
      $('img').each((i, imgEl) => {
        const src = $(imgEl).attr('src') || '';
        if (src.includes('/normal/') || src.includes('/normal_')) {
          image = src;
        }
      });
    }
    if (image && !image.startsWith('http')) {
      image = `https://www.pover.ru${image}`;
    }

    return {
      success: true,
      title,
      image: image || "/product_placeholder.svg",
      specs,
      techSpecs,
      packageItems,
      docs
    };
  } catch (err: any) {
    console.error("getGrsiDetail server action error:", err);
    return {
      success: false,
      error: err.message || "Ошибка получения детальных характеристик СИ"
    };
  }
}
