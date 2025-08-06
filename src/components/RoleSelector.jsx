import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, User } from 'lucide-react'

export const RoleSelector = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)

  const selectRole = async (role) => {
    setLoading(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({ 
          id: user.id, 
          email: user.email,
          app_role: role 
        })
      
      if (error) {
        console.error('Error setting role:', error)
        setLoading(false)
        return
      }
      
      // Force a page reload to refresh auth state
      window.location.reload()
    } catch (error) {
      console.error('Error setting role:', error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-green-50">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="text-center">Select Your Role</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={() => selectRole('administrator')}
            disabled={loading}
            className="w-full h-16 flex items-center gap-3 bg-blue-600 hover:bg-blue-700"
          >
            <Shield className="w-6 h-6" />
            <div className="text-left">
              <div className="font-semibold">Administrator</div>
              <div className="text-sm opacity-90">Manage housing, employees, and system</div>
            </div>
          </Button>
          
          <Button
            onClick={() => selectRole('employee')}
            disabled={loading}
            className="w-full h-16 flex items-center gap-3 bg-green-600 hover:bg-green-700"
          >
            <User className="w-6 h-6" />
            <div className="text-left">
              <div className="font-semibold">Employee</div>
              <div className="text-sm opacity-90">View announcements and submit requests</div>
            </div>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}