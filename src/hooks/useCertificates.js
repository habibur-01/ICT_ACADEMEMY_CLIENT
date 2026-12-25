import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { certificateService } from "../server/certificate/certificateService";
import { errorToast, successToast } from "../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminCertificates() {
  const queryClient = useQueryClient();

  const settingsQuery = useQuery({
    queryKey: ["admin", "certificates", "settings"],
    queryFn: certificateService.getSettings,
  });

  const certificatesQuery = useQuery({
    queryKey: ["admin", "certificates", "list"],
    queryFn: certificateService.adminList,
  });

  const eligibleQuery = useQuery({
    queryKey: ["admin", "certificates", "eligible"],
    queryFn: certificateService.adminEligible,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "certificates"] });
    queryClient.invalidateQueries({ queryKey: ["student", "certificates"] });
  };

  const updateSettings = useMutation({
    mutationFn: certificateService.updateSettings,
    onSuccess: () => {
      invalidate();
      successToast("Certificate template & rules saved");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to save certificate settings")),
  });

  const issueEligible = useMutation({
    mutationFn: certificateService.adminIssueEligible,
    onSuccess: (res) => {
      invalidate();
      successToast(`Issued ${res?.count ?? 0} certificate(s)`);
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to issue eligible certificates")),
  });

  const issueManual = useMutation({
    mutationFn: certificateService.adminIssueManual,
    onSuccess: () => {
      invalidate();
      successToast("Certificate issued successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to issue certificate")),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) =>
      certificateService.adminUpdateStatus(id, status),
    onSuccess: () => {
      invalidate();
      successToast("Certificate status updated");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to update certificate status")),
  });

  const deleteCertificate = useMutation({
    mutationFn: certificateService.adminRemove,
    onSuccess: () => {
      invalidate();
      successToast("Certificate deleted");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to delete certificate")),
  });

  return {
    settingsQuery,
    certificatesQuery,
    eligibleQuery,
    updateSettings,
    issueEligible,
    issueManual,
    updateStatus,
    deleteCertificate,
  };
}

export function useStudentCertificates() {
  return useQuery({
    queryKey: ["student", "certificates"],
    queryFn: certificateService.myCertificates,
  });
}
