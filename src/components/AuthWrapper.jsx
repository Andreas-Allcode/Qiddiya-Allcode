import React, { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { LoginForm } from '@/components/LoginForm'
import { supabase } from '@/lib/supabase'
import { useLocation, useNavigate } from 'react-router-dom'

export const AuthWrapper = ({ children }) => {
  const { user, loading } = useAuth()
  const [userRole, setUserRole] = useState(null)
  const [roleLoading, setRoleLoading] = useState(true)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      checkUserRole()
    } else {
      setRoleLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!roleLoading && user) {
      if (!userRole && location.pathname !== '/welcome') {
        navigate('/welcome', { replace: true })
      } else if (userRole && location.pathname === '/welcome') {
        if (userRole === 'administrator') {
          navigate('/dashboard', { replace: true })
        } else {
          navigate('/announcements', { replace: true })
        }
      }
    }
  }, [userRole, roleLoading, location.pathname, navigate, user])

  const checkUserRole = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('app_role')
        .eq('id', user.id)
        .single()
      
      setUserRole(profile?.app_role || null)
    } catch (error) {
      console.error('Error checking user role:', error)
      setUserRole(null)
    } finally {
      setRoleLoading(false)
    }
  }

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-green-50">
        <div className="text-lg text-slate-600">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-green-50">
        <LoginForm />
      </div>
    )
  }

  return children
}