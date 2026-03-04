import { toast as sonnerToast, type ExternalToast } from 'vue-sonner';

export type ToastVariant = 'default' | 'success' | 'error' | 'warning' | 'info' | 'destructive';

export interface ToastOptions extends ExternalToast {
  title?: string;
  description?: string;
  variant?: ToastVariant;
}

export function useToast() {
  function toast(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast(options);
    }
    
    const { title, description, variant, ...rest } = options;
    const message = title ?? '';
    const toastOptions = description ? { description, ...rest } : rest;
    
    switch (variant) {
      case 'success':
        return sonnerToast.success(message, toastOptions);
      case 'error':
      case 'destructive':
        return sonnerToast.error(message, toastOptions);
      case 'warning':
        return sonnerToast.warning(message, toastOptions);
      case 'info':
        return sonnerToast.info(message, toastOptions);
      default:
        return sonnerToast(message, toastOptions);
    }
  }

  function success(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast.success(options);
    }
    const { title, description, ...rest } = options;
    return sonnerToast.success(title ?? '', { description, ...rest });
  }

  function error(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast.error(options);
    }
    const { title, description, ...rest } = options;
    return sonnerToast.error(title ?? '', { description, ...rest });
  }

  function warning(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast.warning(options);
    }
    const { title, description, ...rest } = options;
    return sonnerToast.warning(title ?? '', { description, ...rest });
  }

  function info(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast.info(options);
    }
    const { title, description, ...rest } = options;
    return sonnerToast.info(title ?? '', { description, ...rest });
  }

  function loading(options: ToastOptions | string) {
    if (typeof options === 'string') {
      return sonnerToast.loading(options);
    }
    const { title, description, ...rest } = options;
    return sonnerToast.loading(title ?? '', { description, ...rest });
  }

  function dismiss(toastId?: string | number) {
    sonnerToast.dismiss(toastId);
  }

  return {
    toast,
    success,
    error,
    warning,
    info,
    loading,
    dismiss,
  };
}
