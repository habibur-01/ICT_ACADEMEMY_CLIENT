import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { couponService } from "../../server/admin/couponService";
import { errorToast, successToast } from "../../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminCoupons() {
  const queryClient = useQueryClient();

  const couponsQuery = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: couponService.getAll,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] });
  };

  const createCoupon = useMutation({
    mutationFn: couponService.create,
    onSuccess: () => {
      invalidate();
      successToast("Coupon created successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to create coupon")),
  });

  const updateCoupon = useMutation({
    mutationFn: ({ id, data }) => couponService.update(id, data),
    onSuccess: () => {
      invalidate();
      successToast("Coupon updated successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to update coupon")),
  });

  const deleteCoupon = useMutation({
    mutationFn: couponService.delete,
    onSuccess: () => {
      invalidate();
      successToast("Coupon deleted successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to delete coupon")),
  });

  return {
    couponsQuery,
    createCoupon,
    updateCoupon,
    deleteCoupon,
  };
}
