import { useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { jsPDF } from "jspdf";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { auth, db } from "../../firebase/firebase";
import SettingsPageHeader from "../../components/ui/SettingsPageHeader";
import { useSnackbar } from "../../components/ui/M3Snackbar";

export default function Downloads() {
  const defaultMonth = new Date().toISOString().slice(0, 7);
  const [exportMonth, setExportMonth] = useState(defaultMonth);
  const [loadingFormat, setLoadingFormat] = useState(null);
  const { showSnackbar } = useSnackbar();

  const fetchMonthRecords = async () => {
    const user = auth.currentUser;
    if (!user || !exportMonth) {
      throw new Error("Please select a month");
    }

    const snapshot = await getDocs(collection(db, "users", user.uid, "records"));
    const records = [];

    snapshot.forEach((docSnap) => {
      if (docSnap.id.startsWith(`${exportMonth}-`)) {
        const data = docSnap.data();
        records.push({
          date: docSnap.id,
          income: Number(data.totalIncome) || 0,
          expense: Number(data.totalExpense) || 0,
        });
      }
    });

    records.sort((a, b) => a.date.localeCompare(b.date));
    return records;
  };

  const handleExportPDF = async () => {
    setLoadingFormat("pdf");
    try {
      const records = await fetchMonthRecords();
      if (records.length === 0) {
        showSnackbar("No records found for this month", "info");
        return;
      }

      const doc = new jsPDF();
      const totalIncome = records.reduce((s, r) => s + r.income, 0);
      const totalExpense = records.reduce((s, r) => s + r.expense, 0);
      const net = totalIncome - totalExpense;

      // Header
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(11, 87, 208);
      doc.text("CashFlow Monthly Report", 20, 22);

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(68, 71, 78);
      doc.text(`Month: ${exportMonth}`, 20, 31);

      // Table Header
      let y = 46;
      doc.setFillColor(240, 244, 249);
      doc.rect(18, y - 6, 174, 10, "F");
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(27, 31, 38);
      doc.text("Date", 22, y);
      doc.text("Income (Rs.)", 85, y);
      doc.text("Expense (Rs.)", 130, y);
      doc.text("Net (Rs.)", 170, y, { align: "right" });

      y += 10;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);

      records.forEach((rec) => {
        if (y > 265) {
          doc.addPage();
          y = 24;
        }
        const dayNet = rec.income - rec.expense;
        doc.setTextColor(27, 31, 38);
        doc.text(rec.date, 22, y);
        doc.setTextColor(20, 108, 46);
        doc.text(rec.income.toFixed(2), 85, y);
        doc.setTextColor(179, 38, 30);
        doc.text(rec.expense.toFixed(2), 130, y);
        doc.setTextColor(dayNet >= 0 ? 20 : 179, dayNet >= 0 ? 108 : 38, dayNet >= 0 ? 46 : 30);
        doc.text(dayNet.toFixed(2), 170, y, { align: "right" });
        y += 8;
      });

      y += 6;
      if (y > 250) {
        doc.addPage();
        y = 24;
      }

      doc.setDrawColor(196, 199, 208);
      doc.line(18, y, 192, y);
      y += 12;

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(27, 31, 38);
      doc.text("Summary", 22, y);
      y += 9;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(68, 71, 78);
      doc.text("Total Income:", 22, y);
      doc.setTextColor(20, 108, 46);
      doc.text(`Rs. ${totalIncome.toFixed(2)}`, 75, y);
      y += 8;

      doc.setTextColor(68, 71, 78);
      doc.text("Total Expenses:", 22, y);
      doc.setTextColor(179, 38, 30);
      doc.text(`Rs. ${totalExpense.toFixed(2)}`, 75, y);
      y += 8;

      doc.setTextColor(27, 31, 38);
      doc.setFont("helvetica", "bold");
      doc.text("Net Balance:", 22, y);
      doc.setTextColor(net >= 0 ? 20 : 179, net >= 0 ? 108 : 38, net >= 0 ? 46 : 30);
      doc.text(`Rs. ${net.toFixed(2)}`, 75, y);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(116, 119, 127);
      doc.text("Generated offline-ready by CashFlow", 22, 282);
      doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN")}`, 192, 282, {
        align: "right",
      });

      doc.save(`cashflow-${exportMonth}.pdf`);
      showSnackbar("PDF report downloaded", "success");
    } catch (error) {
      console.error("PDF export error:", error);
      showSnackbar(error.message || "Failed to generate PDF", "error");
    } finally {
      setLoadingFormat(null);
    }
  };

  const handleExportCSV = async () => {
    setLoadingFormat("csv");
    try {
      const records = await fetchMonthRecords();
      if (records.length === 0) {
        showSnackbar("No records found for this month", "info");
        return;
      }

      const header = "Date,Income (INR),Expense (INR),Net (INR)";
      const rows = records.map(
        (r) =>
          `${r.date},${r.income.toFixed(2)},${r.expense.toFixed(2)},${(
            r.income - r.expense
          ).toFixed(2)}`
      );
      const csv = [header, ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cashflow-${exportMonth}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showSnackbar("CSV report downloaded", "success");
    } catch (error) {
      console.error("CSV export error:", error);
      showSnackbar(error.message || "Failed to generate CSV", "error");
    } finally {
      setLoadingFormat(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto animate-m3-fade-up">
      <SettingsPageHeader
        title="Export & Download"
        subtitle="Generate offline-ready PDF or CSV reports"
      />

      <div className="rounded-[28px] bg-md-surface-lowest border border-md-outline-variant/40 overflow-hidden m3-elev-1">
        <div className="px-6 py-5 bg-md-income-container/45 border-b border-md-outline-variant/30 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-md-income-container text-md-on-income-container flex items-center justify-center shrink-0">
            <Download size={22} />
          </div>
          <div>
            <h2 className="text-base font-bold text-md-on-surface">
              Monthly Financial Report
            </h2>
            <p className="text-xs text-md-on-surface-variant">
              Works fully offline using cached & synced records
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-medium text-md-on-surface-variant mb-1.5">
              Select Month
            </label>
            <input
              type="month"
              value={exportMonth}
              onChange={(e) => setExportMonth(e.target.value)}
              className="w-full rounded-[14px] border border-md-outline-variant bg-md-surface-low px-4 py-3 text-sm font-medium text-md-on-surface outline-none focus:border-md-primary focus:ring-2 focus:ring-md-primary/20 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleExportPDF}
              disabled={!exportMonth || loadingFormat !== null}
              className="h-12 rounded-full bg-md-primary text-md-on-primary text-sm font-semibold hover:opacity-90 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loadingFormat === "pdf" ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <FileText size={17} />
              )}
              Download PDF
            </button>

            <button
              onClick={handleExportCSV}
              disabled={!exportMonth || loadingFormat !== null}
              className="h-12 rounded-full bg-md-secondary-container text-md-on-secondary-container text-sm font-semibold hover:brightness-95 dark:hover:brightness-110 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loadingFormat === "csv" ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <FileSpreadsheet size={17} />
              )}
              Download CSV
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
