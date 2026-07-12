import { useState } from 'react'
import { Form, Input, Button, Card, Typography, Space } from '@arco-design/web-react'
import { User, Lock, Eye, EyeOff } from '@arco-design/web-react/es/icon'
import { login } from '@/api/auth'
import { store } from '@/store'

const { Title } = Typography

export function LoginPage() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async () => {
    try {
      const values = await form.validate()
      setLoading(true)
      const result = await login(values)
      store.getState().login(result.user, result.token)
      window.location.href = '/'
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <Card style={{ width: 420, boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title heading={3} style={{ marginBottom: 8 }}>CIYO IT资产管理</Title>
          <p style={{ color: '#888' }}>企业级IT资产管理平台</p>
        </div>
        <Form form={form} onSubmit={handleSubmit}>
          <Form.Item
            field="userName"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<User />} placeholder="用户名" size="large" />
          </Form.Item>
          <Form.Item
            field="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input
              prefix={<Lock />}
              suffix={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              }
              type={showPassword ? 'text' : 'password'}
              placeholder="密码"
              size="large"
            />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} size="large" style={{ width: '100%' }}>
              登 录
            </Button>
          </Form.Item>
        </Form>
        <Space direction="vertical" size="large" style={{ display: 'flex', marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#888' }}>
            <span>忘记密码?</span>
            <span>注册新账号</span>
          </div>
        </Space>
      </Card>
    </div>
  )
}