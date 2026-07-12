import { useState, useEffect } from 'react';
import {
  Card,
  Tabs,
  Form,
  Input,
  Button,
  Avatar,
  Message,
  Space,
  Spin,
} from '@arco-design/web-react';
import { IconUser } from '@arco-design/web-react/icon';
import { useProfile, useUpdateProfile, useChangePassword } from '../../hooks/useUsers';
import { useStore } from '../../store';

const FormItem = Form.Item;

export function ProfilePage() {
  const [activeTab, setActiveTab] = useState('basic');
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();

  const { data: profileData, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const { userInfo, updateUserInfo } = useStore();

  const user = profileData?.data;

  useEffect(() => {
    if (user) {
      profileForm.setFieldsValue({
        userName: user.userName,
        nickName: user.nickName,
        email: user.email || '',
        phonenumber: user.phonenumber || '',
      });
    }
  }, [user, profileForm]);

  const handleUpdateProfile = async () => {
    try {
      const values = await profileForm.validate();
      const result = await updateProfile.mutateAsync({
        nickName: values.nickName,
        email: values.email || null,
        phonenumber: values.phonenumber || null,
      });
      if (result.data) {
        updateUserInfo({
          nickName: result.data.nickName,
          email: result.data.email || undefined,
        });
      }
      Message.success('更新成功');
    } catch (err) {
      // 验证失败
    }
  };

  const handleChangePassword = async () => {
    try {
      const values = await passwordForm.validate();
      await changePassword.mutateAsync({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      Message.success('密码修改成功');
      passwordForm.resetFields();
    } catch (err: any) {
      const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
      Message.error(`密码修改失败：${msg}`);
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar size={64} style={{ backgroundColor: '#3370ff' }}>
          <IconUser style={{ fontSize: 32 }} />
        </Avatar>
        <div>
          <h2 style={{ margin: 0, marginBottom: 4 }}>
            {userInfo.nickName || userInfo.userName || '个人中心'}
          </h2>
          <p style={{ margin: 0, color: '#86909c' }}>
            {userInfo.email || ''}
          </p>
        </div>
      </div>

      <Tabs activeTab={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane key="basic" title="基本信息">
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <Spin tip="加载中…" />
            </div>
          ) : (
            <Form form={profileForm} layout="vertical" style={{ maxWidth: 500 }}>
              <FormItem
                label="用户名"
                field="userName"
              >
                <Input disabled />
              </FormItem>
              <FormItem
                label="昵称"
                field="nickName"
                rules={[
                  { required: true, message: '请输入昵称' },
                  { minLength: 1, maxLength: 30, message: '昵称长度为 1-30 个字符' },
                ]}
              >
                <Input placeholder="请输入昵称…" />
              </FormItem>
              <FormItem label="邮箱" field="email">
                <Input placeholder="请输入邮箱…" allowClear />
              </FormItem>
              <FormItem label="手机号" field="phonenumber">
                <Input placeholder="请输入手机号…" allowClear />
              </FormItem>
              <FormItem>
                <Space>
                  <Button
                    type="primary"
                    onClick={handleUpdateProfile}
                    loading={updateProfile.isPending}
                  >
                    保存
                  </Button>
                  <Button onClick={() => profileForm.resetFields()}>
                    重置
                  </Button>
                </Space>
              </FormItem>
            </Form>
          )}
        </Tabs.TabPane>

        <Tabs.TabPane key="password" title="修改密码">
          <Form form={passwordForm} layout="vertical" style={{ maxWidth: 500 }}>
            <FormItem
              label="旧密码"
              field="oldPassword"
              rules={[
                { required: true, message: '请输入旧密码' },
                { minLength: 6, maxLength: 100, message: '密码长度为 6-100 个字符' },
              ]}
            >
              <Input.Password placeholder="请输入旧密码…" />
            </FormItem>
            <FormItem
              label="新密码"
              field="newPassword"
              rules={[
                { required: true, message: '请输入新密码' },
                { minLength: 6, maxLength: 100, message: '密码长度为 6-100 个字符' },
              ]}
            >
              <Input.Password placeholder="请输入新密码…" />
            </FormItem>
            <FormItem
              label="确认新密码"
              field="confirmPassword"
              rules={[
                { required: true, message: '请确认新密码' },
                {
                  validator: (value, cb) => {
                    const newPassword = passwordForm.getFieldValue('newPassword');
                    if (value && value !== newPassword) {
                      return cb('两次输入的密码不一致');
                    }
                    cb();
                  },
                },
              ]}
            >
              <Input.Password placeholder="请确认新密码…" />
            </FormItem>
            <FormItem>
              <Space>
                <Button
                  type="primary"
                  onClick={handleChangePassword}
                  loading={changePassword.isPending}
                >
                  确认修改
                </Button>
                <Button onClick={() => passwordForm.resetFields()}>
                  重置
                </Button>
              </Space>
            </FormItem>
          </Form>
        </Tabs.TabPane>
      </Tabs>
    </Card>
  );
}

export default ProfilePage;
