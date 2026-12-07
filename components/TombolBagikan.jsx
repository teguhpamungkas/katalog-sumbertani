"use client";

import { useEffect, useState } from "react";
import Tombol from "@/components/Tombol";
import { toko } from "@/lib/toko";

export default function TombolBagikan({ nama }) {
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  async function salinKeClipboard(url) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      return;
    }

    const area = document.createElement("textarea");
    area.value = url;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }

  async function handleBagikan() {
    const url = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: nama,
          text: `Lihat ${nama} di ${toko.nama}`,
          url,
        });
        setStatus("Produk dibagikan");
        return;
      } catch (err) {
        if (err?.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await salinKeClipboard(url);
      setStatus("Link tersalin");
    } catch {
      setStatus("Gagal menyalin link");
    }
  }

  return (
    <Tombol
      type="button"
      varian="garis"
      onClick={handleBagikan}
      className="w-full px-5 py-3 text-base sm:w-auto"
    >
      {status || "Bagikan produk"}
    </Tombol>
  );
}
