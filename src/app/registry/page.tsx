"use client";

import React, { useState, useEffect, Suspense } from "react";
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
import { searchGrsi, searchArshinBySerial, GrsiSearchParams, ArshinVerificationRecord } from "@/app/actions/grsi";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<any[]>([]);
  const [arshinResults, setArshinResults] = useState<ArshinVerificationRecord[]>([]);
  const [searchMode, setSearchMode] = useState<"grsi" | "arshin">(searchParams.get("serial") ? "arshin" : "grsi");
  const [arshinSortKey, setArshinSortKey] = useState<ArshinSortKey>("verificationDate");
  const [arshinSortDirection, setArshinSortDirection] = useState<"asc" | "desc">("desc");
  const [expandedRecordId, setExpandedRecordId] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(true);

  // Trigger search based on URL params on load or change
  useEffect(() => {
    // Parse selected years from URL
    const urlYears = searchParams.get("years");
    const activeYears = urlYears ? urlYears.split(",") : [];
    setSelectedYears(activeYears);

    const serial = searchParams.get("serial") || "";
    if (serial) {
      setSearchMode("arshin");
      setShowAdvanced(true);
      setFSerial(serial);
      setFGosnum(searchParams.get("f_gosnum") || "");
      setSelectedYears([]);
      performArshinSearch(serial, searchParams.get("f_gosnum") || undefined);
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
      if (activeYears.length > 0 && !activeYears.includes("��")) {
        let minYear = 2050;
        let maxYear = 1900;
        activeYears.forEach(y => {
            if (y === "�� 2010") {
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
      
      if (activeYears.length > 0 && !activeYears.includes("��")) {
        minYear = 2050;
        maxYear = 1900;
        activeYears.forEach(y => {
            if (y === "�� 2010") {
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
    setLoading(true);
    setError(null);
    setHasSearched(true);
    
    const res = await searchGrsi(searchArgs);
    setLoading(false);
    
    if (res.success) {
      setResults(res.items || []);
      setTotalPages(res.totalPages || 1);
    } else {
      setError(res.error || "�ந��諠 �訡�� �� ���᪥ � ॥���.");
    }
  };

  const performArshinSearch = async (serial: string, registry?: string) => {
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setResults([]);
    setTotalPages(1);
    setExpandedRecordId(null);

    const res = await searchArshinBySerial(serial, registry);
    setLoading(false);

    if (res.success) {
      setArshinResults(res.items);
    } else {
      setArshinResults([]);
      setError(res.error || "�� 㤠���� �믮����� ���� �� ���� <�����>");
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
    if (year === "��") {
      newYears = [];
    } else {
      if (selectedYears.includes(year)) {
        newYears = selectedYears.filter(y => y !== year && y !== "��");
      } else {
        newYears = [...selectedYears.filter(y => y !== "��"), year];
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
    if (showAdvanced && fSerial.trim()) {
      params.set("serial", fSerial.trim());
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
    
    params.set("page", "1"); // Reset to page 1 on new search
    
    router.push(`/registry?${params.toString()}`);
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
    router.push("/registry");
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
          <a href="/">�������</a> / <span>���॥��� ��</span>
        </div>

        {/* Title */}
        <h1 className={styles.title}>������ �।�� ����७��. ���॥��� ��</h1>
        <p className={styles.subtitle}>
          ��樠��� ������-�ࠢ�筨� �⢥ত����� ⨯�� �।�� ����७�� (���� <�����>). 
          ������ �ਡ��, ᪠砩� ��樠��� ���ᠭ�� ⨯�� � ��⮤��� ����ન, � ⠪�� ��ନ� ������ �� 1 ����.
        </p>

        {/* Search Box */}
        <div className={styles.searchBox}>
          <form onSubmit={handleSubmit}>
            {!showAdvanced ? (
              <div className={styles.primarySearchRow}>
                <div className={styles.searchInputWrapper}>
                  <Search className={styles.searchIcon} size={20} />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="������ �������� �ਡ��, ⨯ ��� ����� ���� (���ਬ��, ������ ��� 85208-22)..."
                    className={styles.searchInput}
                  />
                  {q && (
                    <button type="button" className={styles.clearButton} onClick={handleClear}>
                      <X size={18} />
                    </button>
                  )}
                </div>
                <button type="submit" className={styles.btnSearch}>
                  ����
                </button>
              </div>
            ) : (
              <div className={styles.advancedSearchBlock}>
                <div className={styles.advancedGrid}>
                  <div className={styles.formGroup}>
                    <label>������������ �ਡ��</label>
                    <input 
                      type="text" 
                      value={fName} 
                      onChange={(e) => setFName(e.target.value)} 
                      placeholder="���ਬ��, �����⥫� �஢�� ��㪠"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>����� � ���॥��� (����)</label>
                    <input 
                      type="text" 
                      value={fGosnum} 
                      onChange={(e) => setFGosnum(e.target.value)} 
                      placeholder="���ਬ��, 85208-22"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>����⮢�⥫�</label>
                    <input 
                      type="text" 
                      value={fVendor} 
                      onChange={(e) => setFVendor(e.target.value)} 
                      placeholder="���ਬ��, SHENZHEN JUMAOYUAN"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>������祭�� ⨯� ��</label>
                    <input 
                      type="text" 
                      value={fCategName} 
                      onChange={(e) => setFCategName(e.target.value)} 
                      placeholder="���ਬ��, ������ 921"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>�����᪮� ����� �ਡ��</label>
                    <input
                      type="text"
                      value={fSerial}
                      onChange={(e) => setFSerial(e.target.value)}
                      placeholder="���ਬ��, 123456"
                    />
                    <span className={styles.fieldHint}>���� ����ᥩ � ����ઠ� � ���� <�����>. ����� ���� ��� ����� 㪠���� ��� ��筥���.</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20, gap: 12 }}>
                  <button type="button" className={styles.btnToggleAdvanced} onClick={handleClear} style={{ color: 'var(--text-muted)' }}>
                    ������
                  </button>
                  <button type="submit" className={styles.btnSearch} style={{ height: 44 }}>
                    �᪠�� �� ��ࠬ��ࠬ
                  </button>
                </div>
              </div>
            )}

            <div className={styles.advancedToggleRow}>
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
                  <><ChevronUp size={16} /> ���⮩ ���� �� ��ப�</>
                ) : (
                  <><ChevronDown size={16} /> ����७�� ���� �� ���� ���॥���</>
                )}
              </button>
            </div>
          </form>

          {searchMode === "grsi" && <div className={styles.yearsFilterRow}>
            <span className={styles.filterLabel}>��� ॣ����樨 ⨯�:</span>
            <div className={styles.yearsList}>
              {["��", "2026", "2025", "2024", "2023", "2022", "2021", "2020", "2019", "2018", "2017", "2016", "2015", "2014", "2013", "2012", "2011", "2010", "�� 2010"].map(year => {
                const isActive = year === "��" ? selectedYears.length === 0 : selectedYears.includes(year);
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
              {loading ? "����㧪� �ਡ�஢..." : searchMode === "arshin" ? `����� � ����ઠ� �� �����᪮�� ������ (${arshinResults.length})` : `��᫥���� ���������� �ਡ��� (${results.length} �� ��࠭��)`}
            </h2>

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
                <h3>�६���� ���������</h3>
                <p>{error}</p>
              </div>
            )}

            {!loading && !error && searchMode === "arshin" && arshinResults.length === 0 && (
              <div className={styles.noResults}>
                <Info size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                <h3>����� �� �������</h3>
                <p>�஢���� �����᪮� �����. �᫨ ����ᥩ ���, ���஡�� ���� ����� ���� ��� ��筨�� ��� �� ��ᯮ��� �ਡ��.</p>
              </div>
            )}

            {!loading && !error && searchMode === "arshin" && arshinResults.length > 0 && (
              <div className={styles.arshinTableWrap}>
                <table className={styles.arshinTable}>
                  <thead>
                    <tr>
                      {renderArshinHeader("organization", "�࣠������-�����⥫�")}
                      {renderArshinHeader("registry", "�������樮��� ����� ⨯� ��")}
                      {renderArshinHeader("title", "������������ ⨯� ��")}
                      {renderArshinHeader("designation", "������祭�� ⨯� ��")}
                      {renderArshinHeader("modification", "����䨪��� ��")}
                      {renderArshinHeader("serial", "�����᪮� �����")}
                      {renderArshinHeader("verificationDate", "��� ����ન")}
                      {renderArshinHeader("validDate", "����⢨⥫쭠 ��")}
                      {renderArshinHeader("certificateNumber", "����� ᢨ��⥫��⢠ / ����饭��")}
                      {renderArshinHeader("applicability", "�ਣ�������")}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedArshinResults.map((item) => {
                      const suitable = item.applicability === true || item.applicability === "true";
                      const unsuitable = item.applicability === false || item.applicability === "false";
                      const displayDate = (value: string) => value ? value.split("-").reverse().join(".") : "-";
                      const expanded = expandedRecordId === item.id;
                      return (
                        <React.Fragment key={item.id}>
                          <tr>
                            <td>{item.organization || "-"}</td>
                            <td>{item.registry || "-"}</td>
                            <td>{item.title || "-"}</td>
                            <td>{item.designation || "-"}</td>
                            <td>{item.modification || "-"}</td>
                            <td>
                              {item.serial || "-"}
                              <button
                                type="button"
                                className={styles.arshinDetailsToggle}
                                aria-expanded={expanded}
                                aria-controls={`arshin-details-${item.id}`}
                                onClick={() => setExpandedRecordId(expanded ? null : item.id)}
                              >
                                {expanded ? "������ ᢥ�����" : "����窠 ��"}
                              </button>
                            </td>
                            <td>{displayDate(item.verificationDate)}</td>
                            <td>{displayDate(item.validDate)}</td>
                            <td><a className={styles.arshinRecordLink} href={item.url} target="_blank" rel="noopener noreferrer">{item.certificateNumber || "������ ������"}</a></td>
                            <td>
                              {suitable ? <span className={styles.arshinApplicable}><Check size={16} aria-hidden="true" /><span>�ਣ����</span></span>
                                : unsuitable ? <span className={styles.arshinUnsuitable}><X size={16} aria-hidden="true" /><span>���ਣ����</span></span>
                                : "-"}
                            </td>
                          </tr>
                          {expanded && (
                            <tr className={styles.arshinDetailsRow}>
                              <td colSpan={10}>
                                <div id={`arshin-details-${item.id}`} className={styles.arshinDetailsPanel}>
                                  {renderArshinDetailSection("�������� � १����� ����ન ��", [
                                    ["�������樮��� ����� ⨯� ��", item.registry],
                                    ["������祭�� ⨯� ��", item.designation],
                                    ["������������ ⨯� ��", item.title],
                                    ["�����᪮� ����� ��", item.serial],
                                    ["��� ���᪠ ��", item.manufactureYear],
                                    ["����䨪��� ��", item.modification],
                                  ])}
                                  {renderArshinDetailSection("�������� � ����થ", [
                                    ["������������ �࣠����樨-�����⥫�", item.organization],
                                    ["�᫮��� ��� ����� ����ન", item.signCipher],
                                    ["�������� ��", item.owner],
                                    ["��� ����ન", item.verificationType],
                                    ["��� ����ન ��", displayDate(item.verificationDate)],
                                    ["����ઠ ����⢨⥫쭠 ��", displayDate(item.validDate)],
                                    ["���㬥��, �� �᭮����� ���ண� �믮����� ����ઠ", item.documentName],
                                    ["�� �ਣ����", suitable ? "��" : unsuitable ? "���" : ""],
                                    ["����� ᢨ��⥫��⢠ / ����饭��", item.certificateNumber],
                                    ["���� ����ન � ��ᯮ��", item.passportMark],
                                    ["���� ����ન �� ��", item.instrumentMark],
                                  ])}
                                  {renderArshinDetailSection("�।�⢠ ����ન", [
                                    ["�।�⢠ ����७��, �ਬ��塞� � ����⢥ �⠫���", item.verificationStandards],
                                    ["�।�⢠ ����७��, �ਬ��塞� �� ����થ", item.verificationInstruments],
                                  ])}
                                  {renderArshinDetailSection("�������⥫�� ᢥ�����", [
                                    ["�������⥫쭠� ���ଠ��", item.additionalInfo],
                                  ])}
                                  <a className={styles.arshinRecordLink} href={item.url} target="_blank" rel="noopener noreferrer">������ ������ � ���� <�����></a>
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
            )}

            {!loading && !error && searchMode === "grsi" && results.length === 0 && (
              <div className={styles.noResults}>
                <Info size={32} style={{ color: 'var(--text-muted)', marginBottom: 12 }} />
                <h3>�ਡ��� �� �������</h3>
                <p>�� ��襬� ������ � ���㤠��⢥���� ॥��� �� ��祣� �� �������. �஢���� �ࠢ��쭮��� ����ᠭ�� ����� ��� ⨯� �ਡ��.</p>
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
                    <h3>�ਡ��� �� ������� ��� ��࠭��� �����</h3>
                    <p>���஡�� ����� ��㣨� ���� ��� ����� 䨫���.</p>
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
                            <span className={styles.yearText}>��� ॣ.: {item.year}</span>
                          </div>
                          <h3 className={styles.cardTitle}>{item.title}</h3>
                          <div className={styles.cardVendor}>����⮢�⥫�: {item.vendor}</div>
                          {item.validity && (
                            <div className={styles.cardValidity}>
                              �ப ����⢨�: <span>{item.validity}</span>
                            </div>
                          )}
                        </div>

                        <div className={styles.cardActions}>
                          <a href={`/registry/${item.slug}`} className={styles.btnDetail}>
                            ���஡��� / ����䨪���
                          </a>
                          <button 
                            className={styles.btnPoverka}
                            onClick={() => openModal("inquiry", `����ઠ �ਡ��: ${item.title} (���� � ${item.gosnum})`)}
                          >
                            �������� ������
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
          <p style={{ color: 'var(--text-muted)' }}>����㧪� ��࠭��� ॥���...</p>
        </div>
      </div>
    }>
      <RegistrySearchContent />
    </Suspense>
  );
}
