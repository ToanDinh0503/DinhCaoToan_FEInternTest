--Giao dịch của 1 trạm trong khoảng ngày
SELECT *
FROM giao_dich
WHERE tram_id = 1
  AND thoi_gian BETWEEN '2025-08-01' AND '2025-08-31'
ORDER BY thoi_gian;

--Tổng doanh thu theo ngày cho 1 trụ bơm
SELECT CAST(thoi_gian AS DATE) AS ngay,
       SUM(thanh_tien) AS tong_doanhthu
FROM giao_dich
WHERE trubom_id = 2
GROUP BY CAST(thoi_gian AS DATE)
ORDER BY ngay;

--Tổng doanh thu theo ngày cho 1 trạm
SELECT CAST(thoi_gian AS DATE) AS ngay,
       SUM(thanh_tien) AS tong_doanhthu
FROM giao_dich
WHERE tram_id = 1
GROUP BY CAST(thoi_gian AS DATE)
ORDER BY ngay;

--Top 3 hàng hoá bán chạy nhất (số lít) tại 1 trạm trong tháng
SELECT TOP 3 h.ten_hanghoa,
       SUM(gd.so_luong) AS tong_so_luong
FROM giao_dich gd
JOIN hang_hoa h ON gd.hanghoa_id = h.hanghoa_id
WHERE gd.tram_id = 1
  AND YEAR(gd.thoi_gian) = 2025
  AND MONTH(gd.thoi_gian) = 7
GROUP BY h.ten_hanghoa
ORDER BY tong_so_luong DESC;