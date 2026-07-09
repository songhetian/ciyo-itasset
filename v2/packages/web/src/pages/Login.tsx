import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, Card, Message } from '@arco-design/web-react'
import { useAuthStore } from '@/store/auth'
import { loginApi } from '@/api/auth'
import './Login.css'

export default function Login() {
  const [form] = Form.useForm()
  const navigate = useNavigate()
  const setToken = useAuthStore(state => state.setToken)
  const setUserInfo = useAuthStore(state => state.setUserInfo)

  const handleSubmit = async (values: any) => {
    try {
      const res = await loginApi(values)
      setToken(res.token)
      setUserInfo(res.user)
      Message.success('登录成功')
      navigate('/dashboard')
    } catch (err: any) {
      Message.error(err.response?.data?.message || '登录失败')
    }
  }

  return (
    <div className="login-container">
      <Card className="login-card" bordered={false}>
        <div className="login-title">CIYO IT资产管理系统</div>
        <div className="login-subtitle">企业级资产管理平台</div>
        <Form
          form={form}
          layout="vertical"
          onSubmit={handleSubmit}
          initialValues={{ userName: 'admin', password: 'admin123' }}
        >
          <Form.Item
            label="用户名"
            field="userName"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" size="large" />
          </Form.Item>
          <Form.Item
            label="密码"
            field="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password placeholder="请输入密码" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" long size="large">
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}
