"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { EDITOR_COOKIE } from "@/lib/edit/editor-cookie";

import type { SectionStyleOverrides } from "@/lib/sections/section-style";
import type { SectionType } from "@/lib/sections/types";
import type { StyleSettingsValues, TypographyRole } from "@/lib/theme/typography-schema";

export interface SectionStyleTarget {
  id: string;
  type: SectionType;
  backgroundColor: string;
  overrides: SectionStyleOverrides;
}

interface EditModeContextValue {
  canEdit: boolean;
  isEditMode: boolean;
  toggleEditMode: () => void;
  styleSettings: StyleSettingsValues;
  setStyleSettings: (settings: StyleSettingsValues) => void;
  isStyleSidebarOpen: boolean;
  setStyleSidebarOpen: (open: boolean) => void;
  scrollToStyleRole: TypographyRole | null;
  requestStyleScroll: (role: TypographyRole) => void;
  clearStyleScrollRequest: () => void;
  sectionStyleTarget: SectionStyleTarget | null;
  requestSectionStyleScroll: (target: SectionStyleTarget) => void;
  setSectionStyleColor: (backgroundColor: string) => void;
  setSectionStyleOverrides: (patch: Partial<SectionStyleOverrides>) => void;
  clearSectionStyleTarget: () => void;
}

const defaultStyleSettings: StyleSettingsValues = {
  fontHeading: "Inter",
  fontBody: "Inter",
  baseFontSize: "medium",
  typography: {},
};

const EditModeContext = createContext<EditModeContextValue>({
  canEdit: false,
  isEditMode: false,
  toggleEditMode: () => {},
  styleSettings: defaultStyleSettings,
  setStyleSettings: () => {},
  isStyleSidebarOpen: false,
  setStyleSidebarOpen: () => {},
  scrollToStyleRole: null,
  requestStyleScroll: () => {},
  clearStyleScrollRequest: () => {},
  sectionStyleTarget: null,
  requestSectionStyleScroll: () => {},
  setSectionStyleColor: () => {},
  setSectionStyleOverrides: () => {},
  clearSectionStyleTarget: () => {},
});

/**
 * Public pages are cached and shared by every visitor, so whether this
 * visitor can edit is worked out here in the browser, not on the server.
 * Only a browser that has signed in to /admin carries the editor marker
 * cookie, so everyone else never asks. The edit actions themselves still
 * check the sign-in on the server (requireAuth).
 */
function useCanEdit(): boolean {
  const [canEdit, setCanEdit] = useState(false);
  useEffect(() => {
    if (!document.cookie.split("; ").some((c) => c.startsWith(`${EDITOR_COOKIE}=`))) return;
    let stopped = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((session) => {
        if (!stopped) setCanEdit(!!session?.user);
      })
      .catch(() => {});
    return () => {
      stopped = true;
    };
  }, []);
  return canEdit;
}

export function EditModeProvider({
  initialStyleSettings,
  children,
}: {
  initialStyleSettings?: StyleSettingsValues;
  children: ReactNode;
}) {
  const canEdit = useCanEdit();
  const [isEditMode, setIsEditMode] = useState(false);
  const [styleSettings, setStyleSettings] = useState<StyleSettingsValues>(
    initialStyleSettings ?? defaultStyleSettings
  );
  const [isStyleSidebarOpen, setStyleSidebarOpen] = useState(false);
  const [scrollToStyleRole, setScrollToStyleRole] = useState<TypographyRole | null>(null);
  const [sectionStyleTarget, setSectionStyleTarget] = useState<SectionStyleTarget | null>(null);

  return (
    <EditModeContext.Provider
      value={{
        canEdit,
        isEditMode: canEdit && isEditMode,
        toggleEditMode: () => setIsEditMode((prev) => !prev),
        styleSettings,
        setStyleSettings,
        isStyleSidebarOpen,
        setStyleSidebarOpen,
        scrollToStyleRole,
        requestStyleScroll: (role) => {
          setStyleSidebarOpen(true);
          setSectionStyleTarget(null);
          setScrollToStyleRole(role);
        },
        clearStyleScrollRequest: () => setScrollToStyleRole(null),
        sectionStyleTarget,
        requestSectionStyleScroll: (target) => {
          setStyleSidebarOpen(true);
          setScrollToStyleRole(null);
          setSectionStyleTarget(target);
        },
        setSectionStyleColor: (backgroundColor) =>
          setSectionStyleTarget((prev) => (prev ? { ...prev, backgroundColor } : prev)),
        setSectionStyleOverrides: (patch) =>
          setSectionStyleTarget((prev) =>
            prev ? { ...prev, overrides: { ...prev.overrides, ...patch } } : prev,
          ),
        clearSectionStyleTarget: () => setSectionStyleTarget(null),
      }}
    >
      {children}
    </EditModeContext.Provider>
  );
}

export function useEditMode() {
  return useContext(EditModeContext);
}
