'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ComponentProps } from 'react'
import { pergi } from '@/lib/stage'

// Tautan biasa. Klik kiri diputar lewat transisi; tab baru, salin alamat, dan keyboard tetap bawaan browser.
export function Tautan(props: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter()
  return (
    <Link
      {...props}
      draggable={false}
      onNavigate={(e) => {
        e.preventDefault()
        void pergi(props.href, () => router.push(props.href))
      }}
    />
  )
}
