CREATE TABLE tram_xang (
    tram_id INT PRIMARY KEY IDENTITY(1,1),
    ten_tram NVARCHAR(100) NOT NULL,
    dia_chi NVARCHAR(255),
    so_dien_thoai VARCHAR(20),
    ngay_thanh_lap DATE,
    trang_thai BIT DEFAULT 1
);

CREATE TABLE hang_hoa (
    hanghoa_id INT PRIMARY KEY IDENTITY(1,1),
    ten_hanghoa NVARCHAR(50) NOT NULL,  -- VD: Xăng A95, E5, Dầu DO
    don_vi NVARCHAR(20) DEFAULT N'lít',
    gia_hien_tai DECIMAL(12,2) NOT NULL,
    mo_ta NVARCHAR(MAX)
);
CREATE TABLE tru_bom (
    trubom_id INT PRIMARY KEY IDENTITY(1,1),
    tram_id INT NOT NULL,
    hanghoa_id INT NOT NULL,
    ma_tru NVARCHAR(20),
    trang_thai BIT DEFAULT 1,
    CONSTRAINT FK_trubom_tram FOREIGN KEY (tram_id) REFERENCES tram_xang(tram_id),
    CONSTRAINT FK_trubom_hanghoa FOREIGN KEY (hanghoa_id) REFERENCES hang_hoa(hanghoa_id),
    CONSTRAINT UQ_trubom UNIQUE (tram_id, ma_tru) -- không trùng trụ trong cùng 1 trạm
);
CREATE TABLE giao_dich (
    giaodich_id BIGINT PRIMARY KEY IDENTITY(1,1),
    tram_id INT NOT NULL,
    trubom_id INT NOT NULL,
    hanghoa_id INT NOT NULL,
    so_luong DECIMAL(10,2) NOT NULL,
    don_gia DECIMAL(12,2) NOT NULL,
    thanh_tien AS (so_luong * don_gia) PERSISTED, -- cột tính toán
    thoi_gian DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_gd_tram FOREIGN KEY (tram_id) REFERENCES tram_xang(tram_id),
    CONSTRAINT FK_gd_trubom FOREIGN KEY (trubom_id) REFERENCES tru_bom(trubom_id),
    CONSTRAINT FK_gd_hanghoa FOREIGN KEY (hanghoa_id) REFERENCES hang_hoa(hanghoa_id)
);-- Tạo index để tối ưu truy vấn
CREATE INDEX idx_giaodich_tram_thoigian ON giao_dich (tram_id, thoi_gian);
CREATE INDEX idx_giaodich_trubom_thoigian ON giao_dich (trubom_id, thoi_gian);
