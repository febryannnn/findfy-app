"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/components/app-shell";
import { EmptyState, ErrorState, PageHeader, Pagination } from "@/components/common";
import { Confirm } from "@/components/confirm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, ApiError, useApi } from "@/lib/api";
import type { Paginated, User } from "@/lib/types";

export default function UsersPage() {
  const me = useUser();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), ...(search && { q: search }) });
  const { data, error, reload } = useApi<Paginated<User>>(`/users?${query}`);

  if (me.role !== "admin") return <EmptyState title="Halaman ini khusus admin" />;

  async function setRole(user: User, role: User["role"]) {
    try {
      await api(`/users/${user.id}`, { method: "PATCH", json: { role } });
      toast.success(`Role ${user.name} diperbarui`);
      reload();
    } catch (e) {
      toast.error((e as ApiError).message);
    }
  }

  return (
    <>
      <PageHeader title="Pengguna" description="Atur siapa yang bisa memverifikasi klaim." />
      <Input type="search" aria-label="Cari pengguna" placeholder="Cari nama, email, atau NIM" className="mb-4 max-w-sm"
        value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {error ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          <div className="panel overflow-hidden px-2 py-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Nama</TableHead>
                  <TableHead>NIM</TableHead>
                  <TableHead>Laporan</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="pr-4 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.map((user) => {
                  const next = user.role === "admin" ? "user" : "admin";
                  const label = next === "admin" ? "Jadikan admin" : "Jadikan mahasiswa";
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="pl-4">
                        <span className="block font-medium">{user.name}</span>
                        <span className="block text-sm text-muted-foreground">{user.email}</span>
                      </TableCell>
                      <TableCell>{user.nim ?? "–"}</TableCell>
                      <TableCell className="tabular-nums">{user.items_count}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role === "admin" ? "Admin" : "Mahasiswa"}</Badge>
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        {user.id === me.id ? (
                          <span className="text-sm text-muted-foreground">Akun Anda</span>
                        ) : (
                          <Confirm
                            trigger={<Button variant="outline" size="sm">{label}</Button>}
                            title={`${label}?`}
                            description={`Hak akses ${user.name} akan berubah.`}
                            confirmLabel={label}
                            onConfirm={() => setRole(user, next)}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
          <Pagination page={data.meta.current_page} lastPage={data.meta.last_page} onChange={setPage} />
        </>
      )}
    </>
  );
}
