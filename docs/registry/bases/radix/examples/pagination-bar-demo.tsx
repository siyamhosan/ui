"use client";

import { useState } from "react";

import { PaginationBar } from "@/registry/bases/radix/components/pagination-bar";

export default function PaginationBarDemo() {
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(25);

  return (
    <PaginationBar
      className="w-full max-w-2xl"
      label="projects"
      page={page}
      pageSize={pageSize}
      total={412}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(1);
      }}
    />
  );
}
