// utils/alert.ts
import Swal, { SweetAlertIcon } from "sweetalert2";

export const confirmAction = ({
    title,
    text,
    icon = "warning",
    confirmButtonText = "Confirm",
    cancelButtonText = "Cancel",
    confirmButtonColor = "#ef4444",
}) =>
    Swal.fire({
        title,
        text,
        icon,
        showCancelButton: true,
        confirmButtonText,
        cancelButtonText,
        confirmButtonColor,
    });

export const successToast = (message) =>
    Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Success",
        text: message,
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        // Keep the normal SweetAlert2 animations
        showClass: {
            popup: "",
        },
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        },
        customClass: {
            popup: "my-toast",
            title: "my-toast-success",
            icon: "my-toast-icon",
        },
    });

export const errorToast = (message) =>
    Swal.fire({
        toast: true,
        position: "top-end",

        icon: "error",
        title: "Failed",
        text: message,

        showConfirmButton: false,

        timer: 2500,
        timerProgressBar: true,

        // Keep the normal SweetAlert2 animations
        showClass: {
            popup: "",
        },

        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        },

        customClass: {
            popup: "my-toast",
            title: "my-toast-error",
            icon: "my-toast-icon",
        },
    });
