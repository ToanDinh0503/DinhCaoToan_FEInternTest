import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { transactionSchema } from '../../utils/validation';
import { calculateRevenue } from '../../utils/formatters'; // Chỉ giữ calculateRevenue vì không cần formatDateTime nữa
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './GasStationTransactionForm.css';

const GasStationTransactionForm = () => {
  const [notification, setNotification] = useState({ type: '', message: '' });

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue
  } = useForm({
    resolver: yupResolver(transactionSchema),
    defaultValues: {
      thoi_gian: new Date(), // Sử dụng ngày giờ hiện tại (10:25 PM +07, 23/08/2025)
      so_luong: '',
      tru: '',
      doanh_thu: '',
      don_gia: ''
    }
  });

  // Danh sách trụ xăng
  const truOptions = [
    { value: '1', label: 'Trụ 1' },
    { value: '2', label: 'Trụ 2' },
    { value: '3', label: 'Trụ 3' },
    { value: '4', label: 'Trụ 4' },
    { value: '5', label: 'Trụ 5' }
  ];

  // Watch để tính toán tự động
  const soLuong = watch('so_luong');
  const donGia = watch('don_gia');

  // Tính toán doanh thu tự động khi có số lượng và đơn giá
  useEffect(() => {
    if (soLuong && donGia) {
      const doanhthu = calculateRevenue(soLuong, donGia);
      setValue('doanh_thu', doanhthu);
    }
  }, [soLuong, donGia, setValue]);

  const onSubmit = async (data) => {
    try {
      // Simulate API call
      console.log('Dữ liệu giao dịch:', data);
      
      // Simulate loading
      setNotification({ type: 'loading', message: 'Đang xử lý...' });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setNotification({
        type: 'success',
        message: 'Cập nhật giao dịch thành công!'
      });

      // Reset form sau khi thành công
      setTimeout(() => {
        reset();
        setNotification({ type: '', message: '' });
      }, 2000);

    } catch (error) {
      setNotification({
        type: 'error',
        message: 'Có lỗi xảy ra khi cập nhật giao dịch!'
      });
    }
  };

  return (
    <div className="form-container">
      <div className="form-card">
        {/* Header */}
        <div className="form-header">
        <div className="header-left">
          <div className="back-row">
            <button className="back-btn">
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              <span className="back-text">Đóng</span>
            </button>
          </div>
          <h1 className="form-title">Nhập giao dịch</h1>
        </div>
          <button 
            onClick={handleSubmit(onSubmit)}
            className="update-btn"
          >
            Cập nhật
          </button>
        </div>

        {/* Notification */}
        {notification.message && (
          <div className={`notification ${notification.type}`}>
            {notification.type === 'loading' && <div className="spinner"></div>}
            {notification.message}
          </div>
        )}

        {/* Form */}
        <div className="form-content">
          {/* Thời gian */}
          <div className="form-group">
            <Controller
              name="thoi_gian"
              control={control}
              render={({ field }) => (
                <div className="input-wrapper">
                  <DatePicker
                    selected={field.value}
                    onChange={(date) => field.onChange(date)}
                    showTimeSelect
                    timeFormat="HH:mm:ss"
                    timeIntervals={15}
                    dateFormat="dd/MM/yyyy HH:mm:ss"
                    className={`form-input has-right-icon ${errors.thoi_gian ? 'error' : ''}`}
                    placeholderText="Chọn ngày và giờ"
                    wrapperClassName="react-datepicker-wrapper"
                  />
                  <label className="form-label">
                    Thời gian
                  </label>
                  {/* Icon Calendar */}
                  <span className="input-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                      <line x1="16" y1="2" x2="16" y2="6"/>
                      <line x1="8" y1="2" x2="8" y2="6"/>
                      <line x1="3" y1="10" x2="21" y2="10"/>
                    </svg>
                  </span>
                </div>
              )}
            />
            {errors.thoi_gian && (
              <p className="error-message">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.thoi_gian.message}
              </p>
            )}
          </div>

          {/* Số lượng */}
          <div className="form-group">
            <Controller
              name="so_luong"
              control={control}
              render={({ field }) => (
                <div className="input-wrapper">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Nhập số lít"
                    {...field}
                    className={`form-input ${errors.so_luong ? 'error' : ''}`}
                  />
                  <label className="form-label">
                    Số lượng (lít)
                  </label>
                </div>
              )}
            />
            {errors.so_luong && (
              <p className="error-message">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.so_luong.message}
              </p>
            )}
          </div>

          {/* Trụ */}
          <div className="form-group">
            <Controller
              name="tru"
              control={control}
              render={({ field }) => (
                <div className="input-wrapper">
                  <select
                    {...field}
                    className={`form-select ${errors.tru ? 'error' : ''}`}
                  >
                    <option value="">Chọn trụ xăng</option>
                    {truOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <label className="form-label">
                    Trụ xăng
                  </label>
                </div>
              )}
            />
            {errors.tru && (
              <p className="error-message">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.tru.message}
              </p>
            )}
          </div>

          

          {/* Doanh thu */}
          <div className="form-group">
            <Controller
              name="doanh_thu"
              control={control}
              render={({ field }) => (
                <div className="input-wrapper">
                  <input
                    type="number"
                    step="1"
                    placeholder=""
                    {...field}
                    className={`form-input ${errors.doanh_thu ? 'error' : ''}`}
                  />
                  <label className="form-label">
                    Doanh thu
                  </label>
                </div>
              )}
            />
            <div className="help-text">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
              </svg>
              Tự động tính toán: Số lượng × Đơn giá
            </div>
            {errors.doanh_thu && (
              <p className="error-message">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.doanh_thu.message}
              </p>
            )}
          </div>
        {/* Đơn giá */}
        <div className="form-group">
            <Controller
              name="don_gia"
              control={control}
              render={({ field }) => (
                <div className="input-wrapper">
                  <input
                    type="number"
                    step="100"
                    placeholder="Đơn giá mỗi lít"
                    {...field}
                    className={`form-input  ${errors.don_gia ? 'error' : ''}`}
                  />
                  <label className="form-label">
                    Đơn giá (VNĐ/lít)
                  </label>
                </div>
              )}
            />
            {errors.don_gia && (
              <p className="error-message">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {errors.don_gia.message}
              </p>
            )}
                  </div>
                  
          {/* Summary Card */}
          {(soLuong || donGia) && (
            <div className="summary-card">
              <h3 className="summary-title">📊 Tóm tắt giao dịch</h3>
              <div className="summary-content">
                <div className="summary-row">
                  <span>Số lượng:</span>
                  <span><strong>{soLuong || 0} lít</strong></span>
                </div>
                <div className="summary-row">
                  <span>Đơn giá:</span>
                  <span><strong>{donGia ? parseInt(donGia).toLocaleString('vi-VN') : 0} đồng/L</strong></span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-row summary-total">
                  <span>Tổng tiền:</span>
                  <span>
                    <strong>{calculateRevenue(soLuong, donGia) ? parseInt(calculateRevenue(soLuong, donGia)).toLocaleString('vi-VN') : 0} VNĐ</strong>
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GasStationTransactionForm;