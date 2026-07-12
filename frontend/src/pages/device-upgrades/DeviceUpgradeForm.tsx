import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Space,
  Form,
  Input,
  InputNumber,
  Select,
  Message,
  Spin,
} from '@arco-design/web-react';
import { IconArrowLeft, IconSave } from '@arco-design/web-react/icon';
import {
  useCreateDeviceUpgrade,
  useDeviceUpgradeById,
} from '../../hooks/useDeviceUpgrades';
import type { CreateDeviceUpgradeRequest, OperationType } from '../../api/device-upgrade';

const FormItem = Form.Item;

const OPERATION_TYPE_OPTIONS: { label: string; value: OperationType }[] = [
  { label: '添加', value: 'ADD' },
  { label: '替换', value: 'REPLACE' },
  { label: '移除', value: 'REMOVE' },
];

interface DeviceUpgradeFormProps {
  mode: 'create';
  id?: string;
}

export function DeviceUpgradeForm({ mode }: DeviceUpgradeFormProps) {
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);
  const createDeviceUpgrade = useCreateDeviceUpgrade();

  const handleBack = () => {
    window.history.back();
  };

  const handleFormChange = () => {
    setIsDirty(true);
  };

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  const handleSubmit = async () => {
    try {
      const values = (await form.validate()) as CreateDeviceUpgradeRequest;
      await createDeviceUpgrade.mutateAsync(values);
      Message.success('创建成功');
      setIsDirty(false);
      handleBack();
    } catch (err) {
      // 验证失败
    }
  };

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>新建设备升级</h2>
        </Space>
      </Card>

      <Card>
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onChange={handleFormChange}>
          <FormItem
            label="设备ID"
            field="deviceId"
            rules={[{ required: true, message: '请输入设备ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入设备ID…" />
          </FormItem>

          <FormItem
            label="配件ID"
            field="accessoryId"
            rules={[{ required: true, message: '请输入配件ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入配件ID…" />
          </FormItem>

          <FormItem
            label="操作类型"
            field="operationType"
            initialValue="ADD"
            rules={[{ required: true, message: '请选择操作类型' }]}
          >
            <Select placeholder="请选择操作类型…" style={{ width: '100%' }}>
              {OPERATION_TYPE_OPTIONS.map((opt) => (
                <Select.Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Select.Option>
              ))}
            </Select>
          </FormItem>

          <FormItem label="原配件ID" field="originalAccessoryId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="替换操作时填写原配件ID" />
          </FormItem>

          <FormItem
            label="数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
          </FormItem>

          <FormItem label="备注" field="note">
            <Input.TextArea
              placeholder="请输入备注…"
              maxLength={500}
              showWordLimit
              style={{ minHeight: 80 }}
              allowClear
            />
          </FormItem>

          <FormItem>
            <Space>
              <Button
                type="primary"
                icon={<IconSave />}
                onClick={handleSubmit}
                loading={createDeviceUpgrade.isPending}
              >
                保存
              </Button>
              <Button onClick={handleBack}>取消</Button>
            </Space>
          </FormItem>
        </Form>
      </Card>
    </div>
  );
}

export default DeviceUpgradeForm;
