"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "../../../lib/utils";
import { useIsMobile } from "../../../lib/hooks/useIsMobile";

const FOCUSABLE = [
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "a[href]",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

function useFocusTrap(isOpen: boolean, containerRef: React.RefObject<HTMLDivElement | null>): void {
  React.useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const container = containerRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;

    const focusable = () =>
      Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => getComputedStyle(el).display !== "none"
      );

    focusable()[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, containerRef]);
}

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  contentRef: React.MutableRefObject<HTMLDivElement | null>;
  titleId: string;
  descriptionId: string;
}

const DialogContext = React.createContext<DialogContextValue | undefined>(undefined);

function useDialogContext(): DialogContextValue {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error("Dialog components must be used inside Dialog");
  }
  return context;
}

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  closeOnOutsideClick?: boolean;
  showCloseButton?: boolean;
}

const Dialog = ({ open, defaultOpen = false, onOpenChange, children }: DialogProps) => {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();

  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : internalOpen;

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  return (
    <DialogContext.Provider value={{ open: currentOpen, setOpen, contentRef, titleId, descriptionId }}>
      {children}
    </DialogContext.Provider>
  );
};

const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ asChild = false, onClick, children, className, ...props }, ref) => {
    const { open, setOpen } = useDialogContext();

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{ onClick?: React.MouseEventHandler<HTMLElement> }>;
      return React.cloneElement(child, {
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          child.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen(!open);
        },
      });
    }

    return (
      <button
        ref={ref}
        {...props}
        type="button"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(!open);
        }}
        className={cn("min-h-[44px] min-w-[44px]", className)}
      >
        {children}
      </button>
    );
  }
);

const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    { className, children, closeOnOutsideClick = true, showCloseButton = true, ...props },
    forwardedRef
  ) => {
    const { open, setOpen, contentRef, titleId, descriptionId } = useDialogContext();
    const isMobile = useIsMobile();
    const [mounted, setMounted] = React.useState(false);
    const [entered, setEntered] = React.useState(false);

    useFocusTrap(open, contentRef);

    React.useEffect(() => {
      setMounted(true);
      return () => setMounted(false);
    }, []);

    React.useEffect(() => {
      if (!open) {
        setEntered(false);
        return;
      }
      const raf = window.requestAnimationFrame(() => setEntered(true));
      return () => window.cancelAnimationFrame(raf);
    }, [open]);

    React.useEffect(() => {
      if (!open) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") setOpen(false);
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, setOpen]);

    React.useEffect(() => {
      if (!open) return;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }, [open]);

    const setRefs = React.useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [contentRef, forwardedRef]
    );

    if (!open || !mounted) return null;

    return createPortal(
      <div
        className="fixed inset-0 z-80 flex items-center justify-center bg-origen-oscuro/60 p-4 backdrop-blur-xs"
        onMouseDown={
          closeOnOutsideClick
            ? (event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }
            : undefined
        }
      >
        <div
          ref={setRefs}
          {...props}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          // Marca para que DialogHeader deje hueco a la derecha cuando hay botón de cerrar.
          data-close-button={showCloseButton ? "" : undefined}
          className={cn(
            "relative w-full border border-border bg-surface-alt shadow-2xl",
            "transition-transform duration-300 ease-out",
            isMobile
              ? cn(
                  // El propio panel NO se desplaza -- solo recorta (overflow-hidden) y
                  // deja fijos el tirador y el botón de cerrar. El contenido que no cabe
                  // en max-h se desplaza dentro del wrapper de más abajo, no aquí, para
                  // que el botón de cerrar no se vaya con el scroll (ver bug real: casillas
                  // del código 2FA cortadas al fondo de la pantalla, sin forma de llegar
                  // a ellas, en el flujo de verificación en dos pasos).
                  "fixed bottom-0 inset-x-0 max-h-[90dvh] overflow-hidden rounded-t-3xl flex flex-col",
                  entered ? "translate-y-0" : "translate-y-full"
                )
              : cn(
                  // Mismo patrón que la rama móvil: el panel recorta (overflow-hidden,
                  // necesario para que rounded-2xl no quede tapado por el fondo recto de
                  // DialogHeader/DialogFooter, sticky dentro del wrapper de scroll de más
                  // abajo) y limita su altura (max-h) para que el contenido que no cabe
                  // tenga scroll interno en vez de quedar cortado e inalcanzable (bug
                  // real: Payment Element de Stripe con varios métodos de pago, o un
                  // formulario largo, sin forma de llegar al final con
                  // document.body.style.overflow fijado en "hidden").
                  "max-w-lg max-h-[85dvh] overflow-hidden rounded-2xl flex flex-col",
                  entered ? "translate-y-0" : "translate-y-4"
                ),
            className
          )}
        >
          {isMobile && (
            <div className="mx-auto mb-2 mt-3 h-1 w-10 rounded-full bg-border-subtle shrink-0" aria-hidden />
          )}

          {showCloseButton && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar"
              // z-20: por encima de DialogHeader/DialogFooter (sticky, z-10 y opacos). Sin capa, la cabecera
              // tapaba el botón y los diálogos con DialogHeader se quedaban sin «×» visible.
              className="absolute right-3 top-3 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          {/* Wrapper de scroll interno en ambas ramas: DialogHeader/DialogFooter son
              sticky dentro de este contenedor (no del panel exterior, que solo recorta)
              para que título y acciones sigan siempre visibles mientras el contenido
              intermedio se desplaza. */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        </div>
      </div>,
      document.body
    );
  }
);

const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "sticky top-0 z-10 border-b border-border-subtle bg-surface-alt px-6 pb-3 pt-5",
        // Deja sitio al botón de cerrar (44 px + 12 px de margen) para que un título largo no quede debajo.
        "[[data-close-button]_&]:pr-14",
        className
      )}
      {...props}
    />
  )
);

const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => {
    const { titleId } = useDialogContext();
    return (
      <h2 ref={ref} id={titleId} className={cn("text-lg font-semibold text-origen-bosque", className)} {...props} />
    );
  }
);

const DialogDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => {
    const { descriptionId } = useDialogContext();
    return <p ref={ref} id={descriptionId} className={cn("mt-1 text-sm text-text-subtle", className)} {...props} />;
  }
);

const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "sticky bottom-0 z-10 flex items-center justify-end gap-3 border-t border-border-subtle bg-surface-alt px-6 py-4",
        className
      )}
      {...props}
    />
  )
);

export interface DialogCloseProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
}

const DialogClose = React.forwardRef<HTMLButtonElement, DialogCloseProps>(
  ({ asChild = false, onClick, children, className, ...props }, ref) => {
    const { setOpen } = useDialogContext();

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{ onClick?: React.MouseEventHandler<HTMLElement> }>;
      return React.cloneElement(child, {
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          child.props.onClick?.(event);
          if (!event.defaultPrevented) setOpen(false);
        },
      });
    }

    return (
      <button
        ref={ref}
        {...props}
        type="button"
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) setOpen(false);
        }}
        className={cn("min-h-[44px] min-w-[44px]", className)}
      >
        {children}
      </button>
    );
  }
);

DialogTrigger.displayName = "DialogTrigger";
DialogContent.displayName = "DialogContent";
DialogHeader.displayName = "DialogHeader";
DialogTitle.displayName = "DialogTitle";
DialogDescription.displayName = "DialogDescription";
DialogFooter.displayName = "DialogFooter";
DialogClose.displayName = "DialogClose";

export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
};
