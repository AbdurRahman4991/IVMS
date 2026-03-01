import * as XLSX from "xlsx-js-style";

/**
 * Retailer report (Thana-wise) with:
 * - Top info row (Thana..Year) -> 2 rows tall, 2 cols wide (2x2 merge), bold, bg #CCCCCC
 * - Main header -> black bg, white bold text
 *    - Fixed cols (SL/Name/Address/Contact) vertically merged (2 rows)
 *    - Each Brand header merged (2 cols) with subheader Qty/% on 2nd row
 *    - Total header merged (2 cols) with subheader Qty/%
 * - Data rows with borders + % formatting
 * - Thana Total row at bottom of each group:
 *    - First two columns merged (SL+Name) shows "Thana Total"
 *    - Brand totals + percentages + total qty + 100%
 */
export function generateRetailerReportExcel(groupedData, brandFields, extraInfo = {}) {
    const wb = XLSX.utils.book_new();
    const rows = [];
    const merges = [];

    const FIXED_COLS = ["SL", "Name of Retail shop", "Address", "Contact Number"];
    const totalCols = FIXED_COLS.length + (brandFields.length * 2) + 2; // Total Qty + Total %

    const emptyRow = () => Array(totalCols).fill("");

    const borderThin = {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } }
    };

    const STYLE_INFO = {
        font: { bold: true, sz: 10 },
        fill: { fgColor: { rgb: "CCCCCC" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: borderThin
    };

    const STYLE_HEADER_BLACK = {
        font: { bold: true, sz: 10, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "000000" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: borderThin
    };

    const STYLE_TOTAL_ROW = {
        font: { bold: true, sz: 10 },
        fill: { fgColor: { rgb: "CCCCCC" } },
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: borderThin
    };

    const STYLE_CELL_DEFAULT = (colIndex) => ({
        font: { sz: 10 },
        alignment: {
            vertical: "center",
            horizontal:
                colIndex === 0 ? "center" :
                    (colIndex === 1 || colIndex === 2 ? "left" : "right")
        },
        border: borderThin
    });

    // ----- Track row ranges for styling later -----
    // each group: { infoStart, infoEnd, headerStart, headerEnd, dataStart, dataEnd, totalRow }
    const groupRanges = [];

    groupedData.forEach((group, groupIndex) => {
        // ===== TOP INFO: 2 ROWS, 2x2 merges for each pair =====
        const infoStart = rows.length;
        const infoRow1 = emptyRow();
        const infoRow2 = emptyRow();

        const infoPairs = [
            ["Thana:", group.thana || "-"],
            ["Territory:", group.territory || "-"],
            ["Area:", group.area || "-"],
            ["Region:", group.region || "-"],
            ["Division:", group.division || "-"],
            ["Wing:", group.wing || "-"],
            ["Zone:", group.zone || "-"],
            ["Month:", extraInfo.month || "-"],
            // ["Year:", extraInfo.year || "-"],
        ];

        let c = 0;
        for (const [k, v] of infoPairs) {
            if (c + 1 >= totalCols) break;

            // put full text in the top-left of the 2x2 merged block
            infoRow1[c] = `${k} ${v}`;
            infoRow1[c + 1] = "";
            infoRow2[c] = "";
            infoRow2[c + 1] = "";

            merges.push({
                s: { r: infoStart, c },
                e: { r: infoStart + 1, c: c + 1 }
            });

            c += 2;
        }

        rows.push(infoRow1);
        rows.push(infoRow2);

        const infoEnd = rows.length - 1;

        // spacer row
        rows.push(emptyRow());

        // ===== MAIN HEADER: 2 ROWS =====
        const headerStart = rows.length;
        const header1 = emptyRow();
        const header2 = emptyRow();

        // Fixed columns vertically merged
        FIXED_COLS.forEach((t, i) => {
            header1[i] = t;
            merges.push({ s: { r: headerStart, c: i }, e: { r: headerStart + 1, c: i } });
        });

        // Brands (2 col merge) + Qty/%
        let col = FIXED_COLS.length;
        brandFields.forEach((b) => {
            header1[col] = b.label;
            header1[col + 1] = "";
            header2[col] = "Qty";
            header2[col + 1] = "%";
            merges.push({ s: { r: headerStart, c: col }, e: { r: headerStart, c: col + 1 } });
            col += 2;
        });

        // Total (2 col merge) + Qty/%
        header1[col] = "Total";
        header1[col + 1] = "";
        header2[col] = "Qty";
        header2[col + 1] = "%";
        merges.push({ s: { r: headerStart, c: col }, e: { r: headerStart, c: col + 1 } });

        rows.push(header1);
        rows.push(header2);

        const headerEnd = rows.length - 1;

        // ===== DATA ROWS =====
        const dataStart = rows.length;

        (group.report || []).forEach((item, idx) => {
            const row = [];
            row.push(idx + 1);
            row.push(item.retailer_name || "");
            row.push(item.address || "");
            row.push(item.phone || "");

            // brand qty + %
            brandFields.forEach((b) => {
                row.push(Number(item[b.key] || 0));
                row.push(Number(item[`${b.key}_per`] || 0) / 100);
            });

            // total qty + total %
            row.push(Number(item.total_qty || 0));
            row.push(1);

            rows.push(row);
        });

        const dataEnd = rows.length - 1;

        // ===== THANA TOTAL ROW =====
        const totals = {};
        brandFields.forEach((b) => (totals[b.key] = 0));

        let grandTotal = 0;

        (group.report || []).forEach((item) => {
            brandFields.forEach((b) => {
                totals[b.key] += Number(item[b.key] || 0);
            });
            grandTotal += Number(item.total_qty || 0);
        });

        const totalRowIndex = rows.length;
        const totalRow = emptyRow();

        // Merge first two columns (SL + Name)
        totalRow[0] = "Thana Total";
        totalRow[1] = "";
        merges.push({ s: { r: totalRowIndex, c: 0 }, e: { r: totalRowIndex, c: 1 } });

        // fill totals in brand columns
        let tc = FIXED_COLS.length;
        brandFields.forEach((b) => {
            const qty = totals[b.key];
            const per = grandTotal ? qty / grandTotal : 0;
            totalRow[tc] = qty;
            totalRow[tc + 1] = per;
            tc += 2;
        });

        totalRow[tc] = grandTotal;
        totalRow[tc + 1] = 1;

        rows.push(totalRow);

        // spacer between groups
        if (groupIndex < groupedData.length - 1) {
            rows.push(emptyRow());
            rows.push(emptyRow());
        }

        groupRanges.push({
            infoStart,
            infoEnd,
            headerStart,
            headerEnd,
            dataStart,
            dataEnd,
            totalRow: totalRowIndex
        });
    });

    // ===== BUILD SHEET =====
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!merges"] = merges;

    // ===== APPLY STYLES BY GROUP RANGES (reliable, no guessing) =====
    const applyStyleToRowRange = (rStart, rEnd, styleFnOrObj) => {
        for (let r = rStart; r <= rEnd; r++) {
            for (let c = 0; c < totalCols; c++) {
                const addr = XLSX.utils.encode_cell({ r, c });
                if (!ws[addr]) ws[addr] = { t: "s", v: "" };
                ws[addr].s = typeof styleFnOrObj === "function" ? styleFnOrObj(c) : styleFnOrObj;
            }
        }
    };

    groupRanges.forEach((g) => {
        // Top info rows (2 rows)
        applyStyleToRowRange(g.infoStart, g.infoEnd, STYLE_INFO);

        // Header rows (2 rows) black
        applyStyleToRowRange(g.headerStart, g.headerEnd, STYLE_HEADER_BLACK);

        // Data rows default
        if (g.dataStart <= g.dataEnd) {
            applyStyleToRowRange(g.dataStart, g.dataEnd, STYLE_CELL_DEFAULT);
        }

        // Total row highlight
        applyStyleToRowRange(g.totalRow, g.totalRow, STYLE_TOTAL_ROW);
    });

    // ===== FORMAT % COLUMNS =====
    // % columns are: after FIXED cols, every 2nd column (Qty/% pairs)
    // + last Total % column too
    const percentCols = [];
    for (let i = 0; i < brandFields.length + 1; i++) {
        percentCols.push(FIXED_COLS.length + (i * 2) + 1);
    }

    Object.keys(ws).forEach((addr) => {
        if (addr.startsWith("!")) return;
        const { c } = XLSX.utils.decode_cell(addr);
        if (percentCols.includes(c)) ws[addr].z = "0.0%";
        // Qty columns format
        if (c >= FIXED_COLS.length && !percentCols.includes(c)) ws[addr].z = "#,##0";
    });

    // ===== COLUMN WIDTHS =====
    ws["!cols"] = [
        { wch: 5 },
        { wch: 30 },
        { wch: 35 },
        { wch: 16 },
        ...brandFields.flatMap(() => [{ wch: 12 }, { wch: 8 }]),
        { wch: 12 },
        { wch: 8 }
    ];

    // ===== ROW HEIGHTS (optional) =====
    ws["!rows"] = ws["!rows"] || [];
    for (let i = 0; i < rows.length; i++) ws["!rows"][i] = { hpt: 18 };

    // ===== Freeze (after first group's header) =====
    // info(2) + spacer(1) + header(2) = 5 rows => freeze at row 5
    ws["!freeze"] = { xSplit: 0, ySplit: 5 };

    // ===== Auto filter on first group's header row 1 (the black header row) =====
    // first group headerStart is groupRanges[0].headerStart
    if (groupRanges.length) {
        const h = groupRanges[0].headerStart;
        ws["!autofilter"] = {
            ref: XLSX.utils.encode_range({ s: { r: h, c: 0 }, e: { r: h + 1, c: totalCols - 1 } })
        };
    }

    XLSX.utils.book_append_sheet(wb, ws, "Retailer Report");
    XLSX.writeFile(wb, "Retailer_Report_Like_Image.xlsx");
}
