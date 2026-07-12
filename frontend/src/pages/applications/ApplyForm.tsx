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
} from '@arco-design/web-react';
import { IconArrowLeft, IconSave } from '@arco-design/web-react/icon';
import { useCreateApplication } from '../../hooks/useApplications';
import type { CreateApplyRequest, ApplyType } from '../../api/apply';

const FormItem = Form.Item;

const APPLY_TYPE_OPTIONS: { label: string; value: ApplyType }[] = [
  { label: '设备领用', value: 'device' },
  { label: '配件申领', value: 'accessory' },
  { label: '维修申请', value: 'repair' },
];

interface ApplyFormProps {
  mode: 'create';
  id?: string;
}

export function ApplyForm({ mode }: ApplyFormProps) {
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);
  const createApplication = useCreateApplication();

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
      const values = (await form.validate()) as CreateApplyRequest;
      await createApplication.mutateAsync(values);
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
          <h2 style={{ margin: 0 }}>新建申请</h2>
        </Space>
      </Card>

      <Card>
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onChange={handleFormChange}>
          <FormItem
            label="申请类型"
            field="applyType"
            rules={[{ required: true, message: '请选择申请类型' }]}
          >
            <Select placeholder="请选择申请类型…" style={{ width: '100%' }}>
              {APPLY_TYPE_OPTIONS.map((opt) => (
                <Select.Option key={opt.value} value={opt.value}>
                  {opt.label}
                </Select.Option>
              ))}
            </Select>
          </FormItem>

          <FormItem
            label="资产ID"
            field="assetId"
            rules={[{ required: true, message: '请输入资产ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入资产ID…" />
          </FormItem>

          <FormItem label="资产类型" field="assetType">
            <Input placeholder="请输入资产类型（可选）…" allowClear />
          </FormItem>

          <FormItem
            label="数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
          </FormItem>

          <FormItem
            label="申请说明"
            field="description"
            rules={[{ required: true, message: '请输入申请说明' }]}
          >
            <Input.TextArea
              placeholder="请输入申请说明…"
              maxLength={500}
              showWordLimit
              style={{ minHeight: 100 }}
              allowClear
            />
          </FormItem>

          <FormItem>
            <Space>
              <Button
                type="primary"
                icon={<IconSave />}
                onClick={handleSubmit}
                loading={createApplication.isPending}
              >
                提交
              </Button>
              <Button onClick={handleBack}>取消</Button>
            </Space>
          </FormItem>
        </Form>
      </Card>
    </div>
  );
}

export default ApplyForm;
