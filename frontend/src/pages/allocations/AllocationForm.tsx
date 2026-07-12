import React, { useEffect, useState } from 'react';
import {
  Card,
  Button,
  Space,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Message,
  Spin,
} from '@arco-design/web-react';
import { IconArrowLeft, IconSave } from '@arco-design/web-react/icon';
import {
  useCreateAllocation,
  useUpdateAllocation,
  useAllocationById,
} from '../../hooks/useAllocations';
import type { CreateAllocationRequest } from '../../api/allocation';

const FormItem = Form.Item;

interface AllocationFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

export function AllocationForm({ mode, id }: AllocationFormProps) {
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);
  const createAllocation = useCreateAllocation();
  const updateAllocation = useUpdateAllocation();

  const { data: allocationData, isLoading: detailLoading } = useAllocationById(
    mode === 'edit' && id ? Number(id) : null
  );

  useEffect(() => {
    if (mode === 'edit' && allocationData?.data) {
      form.setFieldsValue(allocationData.data);
    }
  }, [mode, allocationData, form]);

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
      const values = (await form.validate()) as CreateAllocationRequest;
      if (mode === 'create') {
        await createAllocation.mutateAsync(values);
        Message.success('创建成功');
      } else if (id) {
        await updateAllocation.mutateAsync({ id: Number(id), data: values });
        Message.success('更新成功');
      }
      setIsDirty(false);
      handleBack();
    } catch (err) {
      // 验证失败
    }
  };

  const isLoading = mode === 'edit' && detailLoading;

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 100 }}>
        <Spin tip="加载中…" />
      </div>
    );
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space>
          <Button icon={<IconArrowLeft />} onClick={handleBack}>
            返回
          </Button>
          <h2 style={{ margin: 0 }}>{mode === 'create' ? '新增分配' : '编辑分配'}</h2>
        </Space>
      </Card>

      <Card>
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onChange={handleFormChange}>
          <FormItem
            label="资产类型"
            field="assetType"
            rules={[{ required: true, message: '请选择资产类型' }]}
          >
            <Select placeholder="请选择资产类型…" style={{ width: '100%' }}>
              <Select.Option value="device">设备</Select.Option>
              <Select.Option value="accessory">配件</Select.Option>
            </Select>
          </FormItem>

          <FormItem
            label="资产ID"
            field="assetId"
            rules={[{ required: true, message: '请输入资产ID' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入资产ID…" />
          </FormItem>

          <FormItem
            label="持有方类型"
            field="ownerType"
            initialValue="user"
            rules={[{ required: true, message: '请选择持有方类型' }]}
          >
            <Select placeholder="请选择持有方类型…" style={{ width: '100%' }}>
              <Select.Option value="user">用户</Select.Option>
              <Select.Option value="location">位置</Select.Option>
              <Select.Option value="asset">资产</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="持有方ID" field="ownerId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入持有方ID…" />
          </FormItem>

          <FormItem
            label="数量"
            field="quantity"
            initialValue={1}
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入数量…" />
          </FormItem>

          <FormItem label="状态" field="status" initialValue="active">
            <Select placeholder="请选择状态…" style={{ width: '100%' }}>
              <Select.Option value="reserved">预留</Select.Option>
              <Select.Option value="active">使用中</Select.Option>
            </Select>
          </FormItem>

          <FormItem label="分配日期" field="allocationDate">
            <DatePicker style={{ width: '100%' }} placeholder="请选择分配日期…" />
          </FormItem>

          <FormItem label="预计归还日期" field="expectedReturnDate">
            <DatePicker style={{ width: '100%' }} placeholder="请选择预计归还日期…" />
          </FormItem>

          <FormItem label="备注" field="note">
            <Input.TextArea
              placeholder="请输入备注…"
              maxLength={255}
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
                loading={createAllocation.isPending || updateAllocation.isPending}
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

export default AllocationForm;
