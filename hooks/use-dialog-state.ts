// hooks/use-dialog-state.ts
"use client"

import { useState, useCallback } from "react";

// Using TypeScript generics (<T>) makes this hook reusable and type-safe.
// T will represent the type of the item being managed (e.g., IProduct, IStaffMember).
export function useDialogState<T>() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  // By using Partial<T>, currentItem can be an incomplete object, which is useful for "add new" forms.
  const [currentItem, setCurrentItem] = useState<Partial<T> | null>(null);

  // --- MODIFIED & NEW FUNCTIONS ---

  const openAddDialog = useCallback((initialItem: Partial<T> = {}) => {
    setCurrentItem(initialItem);
    setIsAddDialogOpen(true);
  }, []);

  const openEditDialog = useCallback((item: T, closeViewFirst = false) => {
    if (closeViewFirst) setIsViewDialogOpen(false); // Closes the view dialog if editing from there
    setCurrentItem(item);
    setIsEditDialogOpen(true);
  }, []);

  const openDeleteDialog = useCallback((item: T) => {
    setCurrentItem(item);
    setIsDeleteDialogOpen(true);
  }, []);
  
  const openViewDialog = useCallback((item: T) => {
    setCurrentItem(item);
    setIsViewDialogOpen(true);
  }, []);

  // <<< THIS IS THE MISSING FUNCTION >>>
  const closeAllDialogs = useCallback(() => {
    setIsAddDialogOpen(false);
    setIsEditDialogOpen(false);
    setIsDeleteDialogOpen(false);
    setIsViewDialogOpen(false);
    setCurrentItem(null); // Clear the item from state
  }, []);

  // <<< AND IT MUST BE RETURNED HERE >>>
  return {
    isAddDialogOpen, setIsAddDialogOpen,
    isEditDialogOpen, setIsEditDialogOpen,
    isDeleteDialogOpen, setIsDeleteDialogOpen,
    isViewDialogOpen, setIsViewDialogOpen,
    currentItem, setCurrentItem,
    openAddDialog,
    openEditDialog,
    openDeleteDialog,
    openViewDialog,
    closeAllDialogs, // Now the function is exported from the hook
  };
}