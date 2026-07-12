import { useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from '@/layout'
import { LoginPage } from '@/pages/Login'
import { DashboardPage } from '@/pages/Dashboard'
import { DevicePage } from '@/pages/Device'
import { AccessoryPage } from '@/pages/Accessory'
import { AllocationPage } from '@/pages/Allocation'
import { ApplyPage } from '@/pages/Apply'
import { FailurePage } from '@/pages/Failure'
import { MaintenancePage } from '@/pages/Maintenance'
import { StocktakePage } from '@/pages/Stocktake'
import { BrandPage } from '@/pages/Brand'
import { ModelPage } from '@/pages/Model'
import { CategoryPage } from '@/pages/Category'
import { UserPage } from '@/pages/User'
import { store } from '@/store'
import { getMe } from '@/api/auth'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false
    }
  }
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = store()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      if (!token) {
        setLoading(false)
        return
      }
      try {
        await getMe()
      } catch {
        store.getState().logout()
      }
      setLoading(false)
    }
    checkAuth()
  }, [token])

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px' }}>加载中...</div>
  }

  if (!token) {
    return <Navigate to="/login" />
  }

  return <>{children}</>
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <DashboardPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/device',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <DevicePage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/accessory',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <AccessoryPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/allocation',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <AllocationPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/apply',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <ApplyPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/failure',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <FailurePage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/maintenance',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <MaintenancePage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/stocktake',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <StocktakePage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/brand',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <BrandPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/model',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <ModelPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/category',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <CategoryPage />
        </AppLayout>
      </ProtectedRoute>
    )
  },
  {
    path: '/user',
    element: (
      <ProtectedRoute>
        <AppLayout>
          <UserPage />
        </AppLayout>
      </ProtectedRoute>
    )
  }
])

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}