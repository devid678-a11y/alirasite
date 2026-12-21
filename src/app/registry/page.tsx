"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { 
  Search, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  Download, 
  Wrench, 
  ChevronLeft, 
  ChevronRight,
  BookOpen,
  Info,
  X,
  Check,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { searchGrsi, GrsiSearchParams, ArshinVerificationRecord } from "@/app/actions/grsi";
import { useModal } from "@/context/ModalContext";
import styles from "./grsi.module.css";

type ArshinSortKey = "organization" | "registry" | "title" | "designation" | "modification" | "serial" | "verificationDate" | "validDate" | "certificateNumber" | "applicability";

function RegistrySearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openModal } = useModal();

  // Search input states
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [fName, setFName] = useState(searchParams.get("f_name") || "");
  const [fGosnum, setFGosnum] = useState(searchParams.get("f_gosnum") || "");
  const [fVendor, setFVendor] = useState(searchParams.get("f_vendor") || "");
  const [fCategName, setFCategName] = useState(searchParams.get("f_categ_name") || "");
  const [fSerial, setFSerial] = useState(searchParams.get("serial") || "");
  
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [showAdvanced, setShowAdvanced] = useState(
    !!(searchParams.get("f_name") || searchParams.get("f_gosnum") || searchParams.get("f_vendor") || searchParams.get("f_categ_name") || searchParams.get("serial"))
  );

  // Selected years state for multi-select
  const [selectedYears, setSelectedYears] = useState<string[]>([]);

  // Results state
  const requestId = useRef(0);
  const arshinAbort = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyWarning, setHistoryWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [arshinResults, setArshinResults] = useState<ArshinVerificationRecord[]>([]);
  const [searchMode, setSearchMode] = useState<"grsi" | "arshin">(searchParams.get("mode") === "grsi" ? "grsi" : "arshin");
  const [arshinSortKey, setArshinSortKey] = useState<ArshinSortKey>("verificationDate");
  const [arshinSortDirection, setArshinSortDirection] = useState<"asc" | "desc">("desc");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [ownerDetails, setOwnerDetails] = useState<Record<string, string>>({});
  const [pdfBusy, setPdfBusy] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const downloadVerificationPdf = async (item: ArshinVerificationRecord) => {
    setPdfBusy(item.id);
    setPdfError(null);
    try {
      let owner = item.owner;
      if (!owner) {
        try {
          const response = await fetch(`/api/registry/owner?id=${encodeURIComponent(item.id)}`);
          if (response.ok) owner = (await response.json()).owner || "";
        } catch { /* Optional data may be unavailable. */ }
      }
      const moduleUrl = "/registry-pdf.js?v=1";
      const { makeRegistryPdf } = await import(/* webpackIgnore: true */ moduleUrl);
      const blob = await makeRegistryPdf(item, owner);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ALIRA-${item.id}.pdf`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      console.error(error);
      setPdfError(item.id);
    } finally { setPdfBusy(null); }
  };

  useEffect(() => {
    if (!expandedRecordId) return;
    const id = expandedRecordId;
    const controller = new AbortController();
    fetch(`/api/registry/owner?id=${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error(); return response.json(); })
      .then(data => setOwnerDetails(previous => ({ ...previous, [id]: data.owner || "Не указан в ФГИС «АРШИН»" })))
      .catch(() => { if (!controller.signal.aborted) setOwnerDetails(previous => ({ ...previous, [id]: "Не удалось загрузить сведения о владельце" })); });
    return () => controller.abort();
  }, [expandedRecordId]);
  const [totalPages, setTotalPages] = useState(1);
  const [arshinTotal, setArshinTotal] = useState<number | null>(null);
  const pageSize = [20, 50, 100].includes(Number(searchParams.get("size"))) ? Number(searchParams.get("size")) : 20;
  const [hasSearched, setHasSearched] = useState(true);

  // Trigger search based on URL params on load or change
  useEffect(() => {
    // Parse selected years from URL
    const urlYears = searchParams.get("years");
    const activeYears = urlYears ? urlYears.split(",") : [];
    setSelectedYears(activeYears);

    const serial = searchParams.get("serial") || "";
    if (searchParams.get("mode") !== "grsi") {
      setSearchMode("arshin");
      setShowAdvanced(true);
      setFSerial(serial);
      setFGosnum(searchParams.get("f_gosnum") || "");
      setSelectedYears([]);
      const currentPage = Number(searchParams.get("page")) || 1;
      setPage(currentPage);
      setFName(searchParams.get("f_name") || "");
      setFVendor(searchParams.get("f_vendor") || "");
      setFCategName(searchParams.get("f_categ_name") || "");
      performArshinSearch(serial, searchParams.get("f_gosnum") || undefined, { title: searchParams.get("f_name") || "", organization: searchParams.get("f_vendor") || "", designation: searchParams.get("f_categ_name") || "", page: currentPage, pageSize, year: searchParams.get("year") || "" });
      return;
    }
    setSearchMode("grsi");
    setArshinResults([]);
    setFSerial("");

    const hasQuery = searchParams.get("q") || 
                     searchParams.get("f_name") || 
                     searchParams.get("f_gosnum") || 
                     searchParams.get("f_vendor") || 
                     searchParams.get("f_categ_name");
    
    if (hasQuery) {
      const searchPage = Number(searchParams.get("page")) || 1;
      setPage(searchPage);
      
      const searchParamsObj: GrsiSearchParams = {
        page: searchPage
      };

      if (searchParams.get("q")) {
        searchParamsObj.q = searchParams.get("q") || "";
        setQ(searchParamsObj.q);
      } else {
        searchParamsObj.f_name = searchParams.get("f_name") || "";
        searchParamsObj.f_gosnum = searchParams.get("f_gosnum") || "";
        searchParamsObj.f_vendor = searchParams.get("f_vendor") || "";
        searchParamsObj.f_categ_name = searchParams.get("f_categ_name") || "";
        
        setFName(searchParamsObj.f_name);
        setFGosnum(searchParamsObj.f_gosnum);
        setFVendor(searchParamsObj.f_vendor);
        setFCategName(searchParamsObj.f_categ_name);
        setShowAdvanced(true);
      }

      // Add year boundaries if any are selected
      if (activeYears.length > 0 && !activeYears.includes("Все")) {
        let minYear = 2050;
        let maxYear = 1900;
        activeYears.forEach(y => {
            if (y === "до 2010") {
                minYear = Math.min(minYear, 1939);
                maxYear = Math.max(maxYear, 2009);
            } else {
                const ny = Number(y);
                if (!isNaN(ny)) {
                    minYear = Math.min(minYear, ny);
                    maxYear = Math.max(maxYear, ny);
                }
            }
        });
        if (minYear !== 2050) searchParamsObj.f_year_from = minYear.toString();
        if (maxYear !== 1900) searchParamsObj.f_year_to = maxYear.toString();
      }

      performSearch(searchParamsObj);
    } else {
      // Load entries (if years selected, query them, else default to all)
      let minYear = 1939;
      let maxYear = new Date().getFullYear();
      
      if (activeYears.length > 0 && !activeYears.includes("Все")) {
        minYear = 2050;
        maxYear = 1900;
        activeYears.forEach(y => {
            if (y === "до 2010") {
                minYear = Math.min(minYear, 1939);
                maxYear = Math.max(maxYear, 2009);
            } else {
                const ny = Number(y);
                if (!isNaN(ny)) {
                    minYear = Math.min(minYear, ny);
                    maxYear = Math.max(maxYear, ny);
                }
            }
        });
      }

      performSearch({
        page: 1,
        f_year_from: minYear === 2050 ? "" : minYear.toString(),
        f_year_to: maxYear === 1900 ? "" : maxYear.toString(),
      });
    }
  }, [searchParams]);

  const performSearch = async (searchArgs: GrsiSearchParams) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    setHasSearched(true);
    
    const res = await searchGrsi(searchArgs);
    if (id !== requestId.current) return;
    setLoading(false);
    
    if (res.success) {
      setResults(res.items || []);
      setTotalPages(res.totalPages || 1);
    } else {
      setError(res.error || "Произошла ошибка при поиске в реестре.");
    }
  };

  const performArshinSearch = async (serial: string, registry?: string, filters: { title?: string; organization?: string; designation?: string; page?: number; pageSize?: number; year?: string } = {}) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setResults([]);
    setTotalPages(1);
    setExpandedRecordId(null);
    setArshinResults([]);
    setArshinTotal(null);
    setHistoryLoading(false);
    setHistoryWarning(null);
    const id = ++requestId.current;

    arshinAbort.current?.abort();
    const controller = new AbortController();
    arshinAbort.current = controller;
    const params = new URLSearchParams({ serial, registry: registry || "", title: filters.title || "", organization: filters.organization || "", designation: filters.designation || "", page: String(filters.page || 1), pageSize: String(filters.pageSize || 20), year: filters.year || "" });
    type SearchResponse = { success: boolean; items: ArshinVerificationRecord[]; total?: number | null; totalPages?: number; error?: string };
    const fetchResults = async (query: URLSearchParams): Promise<SearchResponse> => {
      const response = await fetch(`/api/registry/verifications?${query}`, { signal: controller.signal });
      if (!response.ok) throw new Error("Не удалось получить результаты поверок");
      return response.json();
    };
    const applyResults = (res: SearchResponse, preview = false) => {
      setArshinResults(res.items.filter(item => (!serial.trim() || item.serial.trim().toUpperCase() === serial.trim().toUpperCase()) && (!registry?.trim() || item.registry.trim() === registry.trim())));
      setTotalPages(preview ? 1 : res.totalPages || 1);
      setArshinTotal(preview ? null : res.total ?? null);
      setLoading(false);
    };
    const active = () => !controller.signal.aborted && id === requestId.current;
    let previewShown = false;
    try {
      // A serial search needs the complete instrument history, not just the
      // current-year preview. Fetch years individually to avoid proxy timeouts
      // and publish each year's results as soon as it arrives.
      if (serial.trim() && !filters.year && (filters.page || 1) === 1) {
        setHistoryLoading(true);
        const size = filters.pageSize || 20;
        const collected = new Map<string, ArshinVerificationRecord>();
        const failed: string[] = [];
        let total = 0;
        const currentYear = new Date().getFullYear();
        for (let year = currentYear; year >= 2010; year--) {
          if (!active()) return;
          if (year !== currentYear) await new Promise(resolve => setTimeout(resolve, 1200));
          if (!active()) return;
          const annual = new URLSearchParams(params);
          annual.set("year", String(year));
          try {
            const result = await fetchResults(annual);
            if (!active()) return;
            if (!result.success) throw new Error(result.error);
            for (const item of result.items) {
              if (item.serial.trim().toUpperCase() === serial.trim().toUpperCase() && (!registry?.trim() || item.registry.trim() === registry.trim())) collected.set(item.id, item);
            }
            total += result.total ?? result.items.length;
            if (collected.size) {
              applyResults({ success: true, items: [...collected.values()].sort((a, b) => b.verificationDate.localeCompare(a.verificationDate)).slice(0, size) }, true);
              previewShown = true;
            }
          } catch {
            if (!active()) return;
            failed.push(String(year));
          }
        }
        if (!active()) return;
        const items = [...collected.values()].sort((a, b) => b.verificationDate.localeCompare(a.verificationDate)).slice(0, size);
        if (failed.length) {
          if (items.length) {
            applyResults({ success: true, items }, true);
            setHistoryWarning("История загружена не полностью. Не удалось получить записи за: " + failed.join(", ") + ". Повторите поиск позже.");
          } else setError("Не удалось проверить все годы: " + failed.join(", ") + ". Повторите поиск позже.");
        } else {
          applyResults({ success: true, items, total, totalPages: Math.max(1, Math.ceil(total / size)) });
        }
        return;
      }
      if (!filters.year && (filters.page || 1) === 1) {
        setHistoryLoading(true);
        const latest = new URLSearchParams(params);
        latest.set("year", String(new Date().getFullYear()));
        try {
          const preview = await fetchResults(latest);
          if (!active()) return;
          if (preview.success && preview.items.length > 0) {
            applyResults(preview, true);
            previewShown = true;
          }
        } catch {
          if (!active()) return;
        }
      }
      const res = await fetchResults(params);
      if (!active()) return;
      if (!res.success) throw new Error(res.error || "Не удалось выполнить поиск во ФГИС «АРШИН»");
      applyResults(res);
    } catch (err) {
      if (!active()) return;
      const message = err instanceof Error ? err.message : "Не удалось загрузить результаты";
      if (previewShown) setHistoryWarning("Показаны свежие записи. Полная история пока недоступна: " + message);
      else setError(message);
    } finally {
      if (active()) {
        setLoading(false);
        setHistoryLoading(false);
      }
    }
  };

  const handleArshinSort = (key: ArshinSortKey) => {
    if (key === arshinSortKey) {
      setArshinSortDirection((direction) => direction === "asc" ? "desc" : "asc");
      return;
    }
    setArshinSortKey(key);
    setArshinSortDirection(key === "verificationDate" ? "desc" : "asc");
  };

  const sortedArshinResults = [...arshinResults].sort((a, b) => {
    const left = String(a[arshinSortKey] ?? "");
    const right = String(b[arshinSortKey] ?? "");
    const comparison = left.localeCompare(right, "ru", { numeric: true, sensitivity: "base" });
    return arshinSortDirection === "asc" ? comparison : -comparison;
  });

  const handleYearToggle = (year: string) => {
    let newYears: string[];
    if (year === "Все") {
      newYears = [];
    } else {
      if (selectedYears.includes(year)) {
        newYears = selectedYears.filter(y => y !== year && y !== "Все");
      } else {
        newYears = [...selectedYears.filter(y => y !== "Все"), year];
      }
    }
    
    const params = new URLSearchParams(searchParams.toString());
    if (newYears.length > 0) {
      params.set("years", newYears.join(","));
      params.delete("f_year_from");
      params.delete("f_year_to");
    } else {
      params.delete("years");
      params.delete("f_year_from");
      params.delete("f_year_to");
    }

    params.set("page", "1");
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build query params
    const params = new URLSearchParams();
    if (searchMode === "arshin") {
      if (fName.trim()) params.set("f_name", fName.trim());
      if (fVendor.trim()) params.set("f_vendor", fVendor.trim());
      if (fCategName.trim()) params.set("f_categ_name", fCategName.trim());
      if (fSerial.trim()) params.set("serial", fSerial.trim());
      if (fGosnum.trim()) params.set("f_gosnum", fGosnum.trim());
    } else if (showAdvanced) {
      if (fName.trim()) params.set("f_name", fName.trim());
      if (fGosnum.trim()) params.set("f_gosnum", fGosnum.trim());
      if (fVendor.trim()) params.set("f_vendor", fVendor.trim());
      if (fCategName.trim()) params.set("f_categ_name", fCategName.trim());
    } else {
      if (q.trim()) params.set("q", q.trim());
    }
    
    if (!(showAdvanced && fSerial.trim()) && selectedYears.length > 0) {
      params.set("years", selectedYears.join(","));
      const yearsNum = selectedYears.map(Number);
      params.set("f_year_from", Math.min(...yearsNum).toString());
      params.set("f_year_to", Math.max(...yearsNum).toString());
    }
    
    if (searchMode === "grsi") params.set("mode", "grsi");
    if (searchMode === "arshin") { params.set("size", String(pageSize)); const year = searchParams.get("year"); if (year) params.set("year", year); }
    params.set("page", "1"); // Reset to page 1 on new search
    
    if (searchMode === "arshin") { ++requestId.current; setLoading(true); setArshinResults([]); }
    if (params.toString() === searchParams.toString() && searchMode === "arshin") { performArshinSearch(fSerial, fGosnum, { title: fName, organization: fVendor, designation: fCategName, page: 1, pageSize, year: params.get("year") || "" }); } else if (searchMode === "arshin") window.history.pushState(null, "", `/registry?${params.toString()}`); else router.push(`/registry?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`/registry?${params.toString()}`);
    
    // Scroll to results heading
    const heading = document.getElementById("results-anchor");
    if (heading) {
      heading.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleClear = () => {
    setQ("");
    setFName("");
    setFGosnum("");
    setFVendor("");
    setFCategName("");
    setFSerial("");
    setSelectedYears([]);
    router.push(searchMode === "grsi" ? "/registry?mode=grsi" : "/registry");
  };

  // Generate pagination buttons
  const renderPaginationButtons = () => {
    const buttons = [];
    const maxVisible = 5;
    
    let startPage = Math.max(1, page - 2);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    
    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    // Previous Button
    buttons.push(
      <button 
        key="prev" 
        className={styles.pageBtn}
        disabled={page === 1}
        onClick={() => handlePageChange(page - 1)}
      >
        <ChevronLeft size={16} />
      </button>
    );

    // First page
    if (startPage > 1) {
      buttons.push(
        <button 
          key={1} 
          className={`${styles.pageBtn} ${page === 1 ? styles.pageBtnActive : ""}`}
          onClick={() => handlePageChange(1)}
        >
          1
        </button>
      );
      if (startPage > 2) {
        buttons.push(<span key="dots-start" className={styles.pageDots}>...</span>);
      }
    }

    // Middle pages
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <button
          key={i}
          className={`${styles.pageBtn} ${page === i ? styles.pageBtnActive : ""}`}
          onClick={() => handlePageChange(i)}
        >
          {i}
        </button>
      );
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        buttons.push(<span key="dots-end" className={styles.pageDots}>...</span>);
      }
      buttons.push(
        <button 
          key={totalPages} 
          className={`${styles.pageBtn} ${page === totalPages ? styles.pageBtnActive : ""}`}
          onClick={() => handlePageChange(totalPages)}
        >
          {totalPages}
        </button>
      );
    }

    // Next Button
    buttons.push(
      <button 
        key="next" 
        className={styles.pageBtn}
        disabled={page === totalPages}
        onClick={() => handlePageChange(page + 1)}
      >
        <ChevronRight size={16} />
      </button>
    );

    return buttons;
  };

  const renderArshinHeader = (key: ArshinSortKey, label: string) => {
    const SortIcon = arshinSortKey !== key ? ArrowUpDown : arshinSortDirection === "asc" ? ArrowUp : ArrowDown;
    return (
      <th key={key} aria-sort={arshinSortKey === key ? (arshinSortDirection === "asc" ? "ascending" : "descending") : "none"}>
        <button type="button" className={styles.arshinSortButton} onClick={() => handleArshinSort(key)}>
          {label}<SortIcon size={14} aria-hidden="true" />
        </button>
      </th>
    );
  };

  const renderArshinDetailSection = (title: string, fields: Array<[string, string]>) => {
    const visibleFields = fields.filter(([, value]) => value.trim());
    if (!visibleFields.length) return null;
    return (
      <section className={styles.arshinDetailSection}>
        <h4>{title}</h4>
        <dl className={styles.arshinDetailList}>
          {visibleFields.map(([label, value]) => (
            <div className={styles.arshinDetailItem} key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  };

  return (
    <div className={`${styles.page} ${searchMode === "arshin" ? styles.pageWide : ""}`}>
      <div className={styles.container}>
        {/* Breadcrumbs */}
        <div className={styles.breadcrumbs}>
          <a href="/">Главная</a> / <span>Госреестр СИ</span>
        </div>

        {/* Title */}
        <h1 className={styles.title}>{searchMode === "arshin" ? "Результаты поверок средств измерений" : "Реестр средств измерений. Госреестр СИ"}</h1>
        <p className={styles.subtitle}>Поиск сведений о поверке приборов в ФГИС «АРШИН».</p>

        {/* Search Box */}
        <div className={styles.searchBox}>
          <form onSubmit={handleSubmit}>
            {searchMode === "grsi" && !showAdvanced ? (
              <div className={styles.primarySearchRow}>
                <div className={styles.searchInputWrapper}>
                  <Search className={styles.searchIcon} size={20} />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Введите название прибора, тип или номер ГРСИ (например, МЕГЕОН или 85208-22)..."
                    className={styles.searchInput}
                  />
                  {q && (
                    <button type="button" className={styles.clearButton} onClick={handleClear}>
                      <X size={18} />
                    </button>
                  )}
                </div>
                <button type="submit" className={styles.btnSearch}>
                  Найти
                </button>
              </div>
            ) : (
              <div className={styles.advancedSearchBlock}>
                <div className={styles.advancedGrid}>
                  <div className={styles.formGroup}>
                    <label>Наименование прибора</label>
                    <input 
                      type="text" 
                      value={fName} 
                      onChange={(e) => setFName(e.target.value)} 
                      placeholder="Например, Измерители уровня звука"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Номер в госреестре (ГРСИ)</label>
                    <input 
                      type="text" 
                      value={fGosnum} 
                      onChange={(e) => setFGosnum(e.target.value)} 
                      placeholder="Например, 85208-22"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>{searchMode === "arshin" ? "Организация-поверитель" : "Изготовитель"}</label>
                    <input 
                      type="text" 
                      value={fVendor} 
                      onChange={(e) => setFVendor(e.target.value)} 
                      placeholder={searchMode === "arshin" ? "Название организации" : "SHENZHEN JUMAOYUAN"}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Обозначение типа СИ</label>
                    <input 
                      type="text" 
                      value={fCategName} 
                      onChange={(e) => setFCategName(e.target.value)} 
                      placeholder="Например, МЕГЕОН 921"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Заводской номер прибора</label>
                    <input
                      type="text"
                      value={fSerial}
                      onChange={(e) => setFSerial(e.target.value)}
                      placeholder="Например, 123456"
                    />

                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, gap: 12 }}>
                  <button type="button" className={styles.btnToggleAdvanced} onClick={handleClear} style={{ color: 'var(--text-muted)' }}>
                    Очистить
                  </button>
                  <button type="submit" className={styles.btnSearch} style={{ height: 44 }}>
                    Искать по параметрам
                  </button>
                </div>
              </div>
            )}

            {searchMode === "grsi" && <div className={styles.advancedToggleRow}>
              <button 
                type="button" 
                className={styles.btnToggleAdvanced} 
                onClick={() => {
                  setShowAdvanced(!showAdvanced);
                  // Reset conflicting search forms
                  if (!showAdvanced) setQ("");
                  else {
                    setFName("");
                    setFGosnum("");
                    setFVendor("");
                    setFCategName("");
                    setFSerial("");
                  }
                }}
              >
                {showAdvanced ? (
                  <><ChevronUp size={16} /> Простой поиск по строке</>
                ) : (
                  <><ChevronDown size={16} /> Расширенный поиск по полям Госреестра</>
                )}
              </button>
            </div>}
          </form>

          {searchMode === "arshin" && <div className={styles.yearsFilterRow}>
            <span className={styles.filterLabel}>Год поверки:</span>
            <div className={styles.yearsList}>
              {["", ...Array.from({length: 17}, (_, i) => String(new Date().getFullYear() - i))].map(year => (
                <button key={year} type="button" aria-pressed={(searchParams.get("year") || "") === year} className={`${styles.yearBtn} ${(searchParams.get("year") || "") === year ? styles.yearBtnActive : ""}`} onClick={() => { const params = new URLSearchParams(window.location.search); for (const [key, value] of [["f_name", fName], ["f_gosnum", fGosnum], ["f_vendor", fVendor], ["f_categ_name", fCategName], ["serial", fSerial]]) { if (value.trim()) params.set(key, value.trim()); else params.delete(key); } if (year) params.set("year", year); else params.delete("year"); params.set("page", "1"); window.history.pushState(null, "", `/registry?${params.toString()}`); }}>{year || "Все"}</button>
              ))}
            </div>
          </div>}
          {searchMode === "grsi" && <div className={styles.yearsFilterRow}>
            <span className={styles.filterLabel}>Год регистрации типа:</span>
            <div className={styles.yearsList}>
              {["Все", "2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010", "до 2010"].map(year => {
                const isActive = year === "Все" ? selectedYears.length === 0 : selectedYears.includes(year);
                return (
                  <button
                    key={year}
                    type="button"
                    className={`${styles.yearBtn} ${isActive ? styles.yearBtnActive : ""}`}
                    onClick={() => handleYearToggle(year)}
                  >
                    {year}
                  </button>
                );
              })}
            </div>
          </div>}
        </div>

        {/* Results Heading Anchor */}
        <div id="results-anchor" />

        {/* Results Block */}
        <div className={styles.resultsWrapper}>
            <h2 className={styles.resultsHeading}>
              {loading ? (historyLoading ? "Поиск поверок за все годы..." : "Загрузка приборов...") : searchMode === "arshin" ? `Результаты поверок СИ (${arshinResults.length})` : `Последние добавленные приборы (${results.length} на странице)`}
            </h2>

            {historyLoading && !loading && <p role="status" style={{ margin: "8px 0 16px", color: "var(--text-muted)" }}>История поверок загружается по годам. Найденные записи отображаются сразу…</p>}
            {historyWarning && <p role="status" style={{ margin: "8px 0 16px", color: "var(--text-muted)" }}>{historyWarning}</p>}

            {loading && (
              <div className={styles.loadingSkeleton}>
                <div className={styles.skeletonCard} />
                <div className={styles.skeletonCard} />
                <div className={styles.skeletonCard} />
              </div>
            )}

            {error && !loading && (
              <div className={styles.noResults} style={{ borderColor: 'red' }}>
                <Info size={32} style={{ color: 'red', marginBottom: 12 }} />
                <h3>Временные неполадки</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && searchMode === "arshin" && arshinResults.length === 0 && (
              <div className={styles.noResults}>
                <Info size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                <h3>Записи не найдены</h3>
                <p>Проверьте заводской номер. Если записей нет, попробуйте убрать номер ГРСИ или уточнить его по паспорту прибора.</p>
              </div>
            )}

            {!loading && !error && searchMode === "arshin" && arshinResults.length > 0 && (
              <div>
                <div className={styles.arshinToolbar}>
                  <div className={styles.arshinPageSettings}>
                    <span>{(page - 1) * pageSize + 1}–{(page - 1) * pageSize + arshinResults.length}{arshinTotal !== null ? ` из ${arshinTotal.toLocaleString("ru-RU")}` : ""}</span>
                    <select aria-label="Количество записей на странице" value={pageSize} onChange={(event) => { const params = new URLSearchParams(searchParams.toString()); params.set("size", event.target.value); params.set("page", "1"); router.push(`/registry?${params.toString()}`); }}>
                      {[20, 50, 100].map(size => <option key={size} value={size}>{size}</option>)}
                    </select><span>на страницу</span>
                  </div>
                  {totalPages > 1 && <div className={styles.pagination}>{renderPaginationButtons()}</div>}
                </div>
                <div className={styles.arshinTableWrap}>
                <table className={styles.arshinTable}>
                  <thead>
                    <tr>
                      <th className={styles.expandColumn} aria-label="Подробности" />
                      {renderArshinHeader("organization", "Организация-поверитель")}
                      {renderArshinHeader("registry", "Регистрационный номер типа СИ")}
                      {renderArshinHeader("title", "Наименование типа СИ")}
                      {renderArshinHeader("designation", "Обозначение типа СИ")}
                      {renderArshinHeader("modification", "Модификация СИ")}
                      {renderArshinHeader("serial", "Заводской номер")}
                      {renderArshinHeader("verificationDate", "Дата поверки")}
                      {renderArshinHeader("validDate", "Действительна до")}
                      {renderArshinHeader("certificateNumber", "Номер свидетельства / извещения")}
                      {renderArshinHeader("applicability", "Пригодность")}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedArshinResults.map((item) => {
                      const suitable = item.applicability === true || item.applicability === "true";
                      const unsuitable = item.applicability === false || item.applicability === "false";
                      const displayDate = (value: string) => value ? value.split("-").reverse().join(".") : "—";
                      const expanded = expandedRecordId === item.id;
                      return (
                        <React.Fragment key={item.id}>
                          <tr className={styles.arshinDataRow} onClick={() => setExpandedRecordId(expanded ? null : item.id)}>
                            <td className={styles.expandColumn} onClick={event => event.stopPropagation()}>
                              <button
                                type="button"
                                className={styles.arshinDetailsToggle}
                                aria-label={expanded ? "Скрыть подробности" : "Показать подробности"}
                                aria-expanded={expanded}
                                aria-controls={`arshin-details-${item.id}`}
                                onClick={() => setExpandedRecordId(expanded ? null : item.id)}
                              >
                                {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                              </button>
                            </td>
                            <td>{item.organization || "—"}</td>
                            <td>{item.registry || "—"}</td>
                            <td>{item.title || "—"}</td>
                            <td>{item.designation || "—"}</td>
                            <td>{item.modification || "—"}</td>
                            <td>
                              {item.serial || "—"}

                            </td>
                            <td>{displayDate(item.verificationDate)}</td>
                            <td>{displayDate(item.validDate)}</td>
                            <td><a className={styles.arshinRecordLink} href={item.url} onClick={event => event.stopPropagation()} target="_blank" rel="noopener noreferrer">{item.certificateNumber || "Открыть запись"}</a></td>
                            <td>
                              {suitable ? <span className={styles.arshinApplicable}><Check size={16} aria-hidden="true" /><span>Пригоден</span></span>
                                : unsuitable ? <span className={styles.arshinUnsuitable}><X size={16} aria-hidden="true" /><span>Непригоден</span></span>
                                : "—"}
                            </td>
                          </tr>
                          {expanded && (
                            <tr className={styles.arshinDetailsRow}>
                              <td colSpan={11}>
                                <div id={`arshin-details-${item.id}`} className={styles.arshinDetailsPanel}>
                                  {renderArshinDetailSection("Сведения о результатах поверки СИ", [
                                    ["Регистрационный номер типа СИ", item.registry],
                                    ["Обозначение типа СИ", item.designation],
                                    ["Наименование типа СИ", item.title],
                                    ["Заводской номер СИ", item.serial],
                                    ["Год выпуска СИ", item.manufactureYear],
                                    ["Модификация СИ", item.modification],
                                  ])}
                                  {renderArshinDetailSection("Сведения о поверке", [
                                    ["Наименование организации-поверителя", item.organization],
                                    ["Условный шифр знака поверки", item.signCipher],
                                    ["Владелец СИ", item.owner || ownerDetails[item.id] || "Загрузка сведений…"],
                                    ["Тип поверки", item.verificationType],
                                    ["Дата поверки СИ", displayDate(item.verificationDate)],
                                    ["Поверка действительна до", displayDate(item.validDate)],
                                    ["Документ, на основании которого выполнена поверка", item.documentName],
                                    ["СИ пригодно", suitable ? "Да" : unsuitable ? "Нет" : ""],
                                    ["Номер свидетельства / извещения", item.certificateNumber],
                                    ["Знак поверки в паспорте", item.passportMark],
                                    ["Знак поверки на СИ", item.instrumentMark],
                                  ])}
                                  {renderArshinDetailSection("Средства поверки", [
                                    ["Средства измерений, применяемые в качестве эталона", item.verificationStandards],
                                    ["Средства измерений, применяемые при поверке", item.verificationInstruments],
                                  ])}
                                  {renderArshinDetailSection("Дополнительные сведения", [
                                    ["Дополнительная информация", item.additionalInfo],
                                  ])}
                                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
                                    <button type="button" className={styles.btnDetail} disabled={pdfBusy !== null} onClick={() => void downloadVerificationPdf(item)}><Download size={18} aria-hidden="true" /> {pdfBusy === item.id ? "Формирование…" : "Скачать PDF"}</button>
                                    <a className={styles.arshinRecordLink} href={item.url} target="_blank" rel="noopener noreferrer">Полная запись в ФГИС «АРШИН»</a>
                                    {pdfError === item.id && <span role="alert">Не удалось сформировать PDF. Попробуйте ещё раз.</span>}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
                </div>
              </div>
            )}

            {!loading && !error && searchMode === "grsi" && results.length === 0 && (
              <div className={styles.noResults}>
                <Info size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                <h3>Приборы не найдены</h3>
                <p>По вашему запросу в Государственном реестре СИ ничего не найдено. Проверьте правильность написания номера или типа прибора.</p>
              </div>
            )}

            {!loading && !error && searchMode === "grsi" && results.length > 0 && (() => {
              const displayedResults = selectedYears.length > 0
                ? results.filter((item: any) => {
                    const cleanYear = item.year.replace(/[^\d]/g, "");
                    return selectedYears.includes(cleanYear);
                  })
                : results;

              if (displayedResults.length === 0) {
                return (
                  <div className={styles.noResults}>
                    <Info size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                    <h3>Приборы не найдены для выбранных годов</h3>
                    <p>Попробуйте выбрать другие года или сбросить фильтр.</p>
                  </div>
                );
              }

              return (
                <>
                  <div className={styles.resultsGrid}>
                    {displayedResults.map((item) => (
                      <div key={item.slug} className={styles.registryCard}>
                        <div className={styles.cardImageWrapper}>
                          <img src={item.image} alt={item.title} className={styles.cardImage} />
                        </div>
                        
                        <div className={styles.cardInfo}>
                          <div className={styles.cardHeader}>
                            <span className={styles.gosnumBadge}>{item.gosnum}</span>
                            <span className={styles.yearText}>Год рег.: {item.year}</span>
                          </div>
                          <h3 className={styles.cardTitle}>{item.title}</h3>
                          <div className={styles.cardVendor}>Изготовитель: {item.vendor}</div>
                          {item.validity && (
                            <div className={styles.cardValidity}>
                              Срок действия: <span>{item.validity}</span>
                            </div>
                          )}
                        </div>

                        <div className={styles.cardActions}>
                          <a href={`/registry/${item.slug}`} className={styles.btnDetail}>
                            Подробнее / Спецификация
                          </a>
                          <button 
                            className={styles.btnPoverka}
                            onClick={() => openModal("inquiry", `Поверка прибора: ${item.title} (ГРСИ № ${item.gosnum})`)}
                          >
                            Заказать поверку
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className={styles.pagination}>
                      {renderPaginationButtons()}
                    </div>
                  )}
                </>
              );
            })()}
        </div>
      </div>
    </div>
  );
}

export default function RegistryPage() {
  return (
    <Suspense fallback={
      <div className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.title}>Реестр средств измерений. Госреестр СИ</h1>
          <p className={styles.subtitle}>Поиск сведений об утверждённых типах средств измерений и результатах поверки во ФГИС «АРШИН».</p>
          <form action="/registry" method="get" className={styles.searchBox}>
            <label htmlFor="registry-initial-search">Модель прибора или номер в Госреестре</label>
            <input id="registry-initial-search" name="q" className={styles.searchInput} placeholder="Например, 85208-22" />
            <input type="hidden" name="mode" value="grsi" />
            <button type="submit" className={styles.btnSearch}>Найти</button>
          </form>
        </div>
      </div>
    }>
      <RegistrySearchContent />
    </Suspense>
  );
}
