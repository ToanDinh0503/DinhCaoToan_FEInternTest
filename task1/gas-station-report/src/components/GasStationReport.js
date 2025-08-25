import React, { useState } from "react";
import * as XLSX from "xlsx";
import "./GasStationReport.css";

const GasStationReport = () => {
  const [data, setData] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [result, setResult] = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);

  // Hàm chuyển đổi thời gian Excel sang định dạng Date
  const excelTimeToDate = (excelTime, baseDate) => {
    if (typeof excelTime === "string") {
      // Nếu đã là string dạng HH:MM:SS
      return new Date(`${baseDate} ${excelTime}`);
    }
    // Nếu là số Excel time
    const totalMinutes = Math.round(excelTime * 24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return new Date(
      `${baseDate} ${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}:00`
    );
  };

  // Hàm xử lý upload file
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target.result;
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Chuyển đổi sheet thành JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

        // Tìm hàng header (chứa "STT", "Ngày", "Giờ", etc.)
        let headerRowIndex = -1;
        for (let i = 0; i < jsonData.length; i++) {
          if (
            jsonData[i].some(
              (cell) =>
                typeof cell === "string" &&
                (cell.includes("STT") ||
                  cell.includes("Ngày") ||
                  cell.includes("Giờ"))
            )
          ) {
            headerRowIndex = i;
            break;
          }
        }

        if (headerRowIndex === -1) {
          alert("Không tìm thấy header trong file Excel");
          setLoading(false);
          return;
        }

        const headers = jsonData[headerRowIndex];
        const dataRows = jsonData.slice(headerRowIndex + 1);

        // Tìm index của các cột cần thiết
        const timeIndex = headers.findIndex(
          (h) => typeof h === "string" && h.includes("Giờ")
        );
        const dateIndex = headers.findIndex(
          (h) => typeof h === "string" && h.includes("Ngày")
        );
        const amountIndex = headers.findIndex(
          (h) =>
            typeof h === "string" &&
            (h.includes("Thành tiền") || h.includes("VNĐ"))
        );

        // Xử lý dữ liệu
        const processedData = dataRows
          .filter(
            (row) => row && row.length > 0 && row[timeIndex] && row[amountIndex]
          )
          .map((row, index) => {
            let dateStr = "2024-03-21"; // Default date từ ảnh
            if (dateIndex >= 0 && row[dateIndex]) {
              const excelDate = row[dateIndex];
              if (typeof excelDate === "number") {
                const date = XLSX.SSF.parse_date_code(excelDate);
                dateStr = `${date.y}-${date.m
                  .toString()
                  .padStart(2, "0")}-${date.d.toString().padStart(2, "0")}`;
              } else if (typeof excelDate === "string") {
                const parts = excelDate.split("/");
                if (parts.length === 3) {
                  dateStr = `${parts[2]}-${parts[1].padStart(
                    2,
                    "0"
                  )}-${parts[0].padStart(2, "0")}`;
                }
              }
            }

            const timeValue = row[timeIndex];
            const timeDate = excelTimeToDate(timeValue, dateStr);

            let amount = 0;
            const amountValue = row[amountIndex];
            if (typeof amountValue === "number") {
              amount = amountValue;
            } else if (typeof amountValue === "string") {
              amount = parseFloat(amountValue.replace(/[^\d.-]/g, "")) || 0;
            }

            return {
              id: index + 1,
              time: timeDate,
              timeString: timeDate.toLocaleTimeString("vi-VN", {
                hour12: false,
              }),
              amount: amount,
              originalRow: row,
            };
          })
          .filter((item) => !isNaN(item.time.getTime()) && item.amount > 0);

        setData(processedData);
        setResult(null);
        setLoading(false);
      } catch (error) {
        console.error("Lỗi xử lý file:", error);
        alert(
          "Có lỗi xảy ra khi xử lý file. Vui lòng kiểm tra định dạng file."
        );
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Hàm tính toán tổng tiền theo khoảng thời gian
  const calculateTotal = () => {
    if (!startTime || !endTime) {
      alert("Vui lòng nhập đầy đủ giờ bắt đầu và giờ kết thúc");
      return;
    }

    const [startHour, startMin] = startTime.split(":").map(Number);
    const [endHour, endMin] = endTime.split(":").map(Number);

    const startTimeInMinutes = startHour * 60 + startMin;
    const endTimeInMinutes = endHour * 60 + endMin;

    if (startTimeInMinutes >= endTimeInMinutes) {
      alert("Giờ bắt đầu phải nhỏ hơn giờ kết thúc");
      return;
    }

    const filteredData = data.filter((item) => {
      const itemTimeInMinutes =
        item.time.getHours() * 60 + item.time.getMinutes();
      return (
        itemTimeInMinutes >= startTimeInMinutes &&
        itemTimeInMinutes <= endTimeInMinutes
      );
    });

    const total = filteredData.reduce((sum, item) => sum + item.amount, 0);

    setResult({
      total: total,
      count: filteredData.length,
      transactions: filteredData,
      timeRange: `${startTime} - ${endTime}`,
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN").format(amount) + " VNĐ";
  };

  return (
    <div className="gas-station-report">
      <div className="container">
        <h1>Báo Cáo Giao Dịch Cửa Hàng Xăng Dầu</h1>

        {/* Upload Section */}
        <div className="upload-section">
          <div className="upload-area">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="file-input"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className={`upload-btn ${loading ? "loading" : ""}`}
            >
              {loading ? "Đang xử lý..." : "Chọn file Excel"}
            </label>
            {fileName && (
              <p className="file-name">
                File đã chọn: <strong>{fileName}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Data Info */}
        {data.length > 0 && (
          <div className="success-info">
            <p>
              ✅ Đã tải thành công <strong>{data.length}</strong> giao dịch
            </p>
          </div>
        )}

        {/* Time Range Input */}
        {data.length > 0 && (
          <div className="time-range-section">
            <div className="input-group">
              <div className="input-field">
                <label>Giờ bắt đầu</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="time-input"
                />
              </div>
              <div className="input-field">
                <label>Giờ kết thúc</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="time-input"
                />
              </div>
              <button onClick={calculateTotal} className="calculate-btn">
                Tính Tổng
              </button>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="result-section">
            <h2>Kết Quả Tính Toán</h2>
            <div className="result-grid">
              <div className="result-card">
                <p className="result-label">Khoảng thời gian</p>
                <p className="result-value">{result.timeRange}</p>
              </div>
              <div className="result-card">
                <p className="result-label">Số giao dịch</p>
                <p className="result-value count">{result.count}</p>
              </div>
              <div className="result-card">
                <p className="result-label">Tổng thành tiền</p>
                <p className="result-value total">
                  {formatCurrency(result.total)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Transaction List */}
        {result && result.transactions.length > 0 && (
          <div className="transaction-section">
            <h3>Chi Tiết Giao Dịch ({result.count} giao dịch)</h3>
            <div className="table-container">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Thời gian</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {result.transactions.map((transaction, index) => (
                    <tr key={transaction.id}>
                      <td>{index + 1}</td>
                      <td>{transaction.timeString}</td>
                      <td className="amount">
                        {formatCurrency(transaction.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {data.length === 0 && !loading && (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>Chưa có dữ liệu</h3>
            <p>Vui lòng upload file Excel báo cáo để bắt đầu phân tích</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GasStationReport;
