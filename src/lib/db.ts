/**
 * Supabase helper — pake fetch langsung, bukan library @supabase/supabase-js
 * Soalnya librarynya nge-hang di browser
 */

declare const process: {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: string
    NEXT_PUBLIC_SUPABASE_ANON_KEY: string
  }
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

async function getToken(): Promise<string> {
  // Ambil token dari localStorage (diset pas login)
  try {
    const raw = localStorage.getItem('sb-ijnxhbqnlwiuyrluvnpk-auth-token')
    if (raw) {
      const session = JSON.parse(raw)
      return session.access_token || ''
    }
  } catch {}
  return ''
}

export async function api<T = any>(
  method: string,
  table: string,
  options?: {
    body?: any
    params?: string
    headers?: Record<string, string>
  }
): Promise<{ data: T | null; error: any | null }> {
  try {
    const token = await getToken()
    const url = `${supabaseUrl}/rest/v1/${table}${options?.params ? '?' + options.params : ''}`
    
    const headers: Record<string, string> = {
      'apikey': supabaseKey,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation',
      ...options?.headers,
    }
    if (token) headers['Authorization'] = `Bearer ${token}`

    const res = await fetch(url, {
      method,
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    })

    if (!res.ok) {
      const errBody = await res.text().catch(() => '')
      return { data: null, error: { status: res.status, message: errBody } }
    }

    // 204 No Content
    if (res.status === 204) return { data: null, error: null }

    const data = await res.json()
    return { data, error: null }
  } catch (err: any) {
    return { data: null, error: { message: err.message } }
  }
}

export const db = {
  // Customers
  async getCustomers() { return api<any[]>('GET', 'customers', { params: 'deleted=eq.false&order=name.asc' }) },
  async getCustomer(id: number) {
    const res = await api<any[]>('GET', `customers`, { params: `id=eq.${id}&select=*` })
    return { data: res.data?.[0] || null, error: res.error }
  },
  async createCustomer(data: any) { return api<any>('POST', 'customers', { body: data }) },
  async updateCustomer(id: number, data: any) { return api<any>('PATCH', `customers`, { params: `id=eq.${id}`, body: data }) },
  async softDeleteCustomer(id: number) { return api<any>('PATCH', `customers`, { params: `id=eq.${id}`, body: { deleted: true } }) },

  // Products
  async getProducts() { return api<any[]>('GET', 'products', { params: 'deleted=eq.false&order=name.asc' }) },
  async createProduct(data: any) { return api<any>('POST', 'products', { body: data }) },
  async softDeleteProduct(id: number) { return api<any>('PATCH', `products`, { params: `id=eq.${id}`, body: { deleted: true } }) },

  // Discount Steps
  async getDiscountSteps(customerId: number) { return api<any[]>('GET', 'discount_steps', { params: `customer_id=eq.${customerId}&order=step_order.asc` }) },
  async createDiscountSteps(steps: any[]) { return api<any>('POST', 'discount_steps', { body: steps }) },

  // Transactions
  async getTransactions() { return api<any[]>('GET', 'transactions', { params: 'select=*,customers(name)&order=tanggal.desc,id.desc' }) },
  async getTransaction(id: number) {
    const res = await api<any[]>('GET', 'transactions', { params: `id=eq.${id}&select=*,customers(name)` })
    return { data: res.data?.[0] || null, error: res.error }
  },
  async createTransaction(data: any) { return api<any>('POST', 'transactions', { body: data }) },
  async updateTransaction(id: number, data: any) { return api<any>('PATCH', `transactions`, { params: `id=eq.${id}`, body: data }) },
  async getTransactionsByCustomer(customerId: number, month: number, year: number) {
    const start = `${year}-${String(month).padStart(2, '0')}-01`
    const end = `${year}-${String(month).padStart(2, '0')}-31`
    return api<any[]>('GET', 'transactions', {
      params: `customer_id=eq.${customerId}&gte(tanggal)=${start}&lte(tanggal)=${end}&order=tanggal.desc`
    })
  },
  async getTransactionsLunas(customerId?: number) {
    let params = 'status=eq.Lunas&is_bonus=eq.false&select=id,status,ongkir'
    if (customerId) params += `&customer_id=eq.${customerId}`
    return api<any[]>('GET', 'transactions', { params })
  },

  // Transaction Lines
  async getLines(transactionId: number) { return api<any[]>('GET', 'transaction_lines', { params: `transaction_id=eq.${transactionId}&select=*,products(name,product_type)` }) },
  async getLinesOmzet(transactionId: number) { return api<any[]>('GET', 'transaction_lines', { params: `transaction_id=eq.${transactionId}&select=line_omzet` }) },
  async createLine(data: any) { return api<any>('POST', 'transaction_lines', { body: data }) },

  // Bonus
  async getBonusGranted(customerId: number) { return api<any[]>('GET', 'bonus_granted', { params: `customer_id=eq.${customerId}&select=amount_consumed` }) },

  // Piutang
  async getPiutangTransactions() { return api<any[]>('GET', 'transactions', { params: 'status=eq.Piutang&select=id,ongkir' }) },
}
