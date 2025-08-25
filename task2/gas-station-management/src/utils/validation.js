import * as yup from "yup";

export const transactionSchema = yup.object({
  thoi_gian: yup
    .date()
    .required("Thời gian là bắt buộc")
    .typeError("Thời gian không hợp lệ"),
  so_luong: yup
    .number()
    .required("Số lượng là bắt buộc")
    .positive("Số lượng phải lớn hơn 0")
    .min(0.1, "Số lượng tối thiểu 0.1 lít")
    .typeError("Số lượng phải là số"),
  tru: yup.string().required("Vui lòng chọn trụ"),
  doanh_thu: yup
    .number()
    .required("Doanh thu là bắt buộc")
    .min(0, "Doanh thu không thể âm")
    .typeError("Doanh thu phải là số"),
  don_gia: yup
    .number()
    .required("Đơn giá là bắt buộc")
    .positive("Đơn giá phải lớn hơn 0")
    .typeError("Đơn giá phải là số"),
});

// Validation cho các trường riêng lẻ
export const validateQuantity = (value) => {
  if (!value) return "Số lượng là bắt buộc";
  if (isNaN(value)) return "Số lượng phải là số";
  if (value <= 0) return "Số lượng phải lớn hơn 0";
  if (value < 0.1) return "Số lượng tối thiểu 0.1 lít";
  return null;
};

export const validatePrice = (value) => {
  if (!value) return "Đơn giá là bắt buộc";
  if (isNaN(value)) return "Đơn giá phải là số";
  if (value <= 0) return "Đơn giá phải lớn hơn 0";
  return null;
};

export const validatePump = (value) => {
  if (!value) return "Vui lòng chọn trụ";
  return null;
};
