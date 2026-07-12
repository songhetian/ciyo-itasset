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
  useCreateStocktake,
  useUpdateStocktake,
  useStocktakeById,
} from '../../hooks/useStocktakes';
import type { CreateStocktakeRequest } from '../../api/stocktake';

const FormItem = Form.Item;
const RangePicker = DatePicker.RangePicker;

interface StocktakeFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

export function StocktakeForm({ mode, id }: StocktakeFormProps) {
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);
  const createStocktake = useCreateStocktake();
  const updateStocktake = useUpdateStocktake();

  const { data: stocktakeData, isLoading: detailLoading } = useStocktakeById(
    mode === 'edit' && id ? Number(id) : null
  );

  useEffect(() => {
    if (mode === 'edit' && stocktakeData?.data) {
      const data = stocktakeData.data;
      form.setFieldsValue({
        ...data,
        dateRange: data.startDate && data.endDate ? [data.startDate, data.endDate] : [],
      });
    }
  }, [mode, stocktakeData, form]);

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
      const values = await form.validate();
      const submitData: CreateStocktakeRequest = {
        name: values.name,
        deptId: values.deptId,
        categoryId: values.categoryId,
        managerId: values.managerId,
        startDate: values.dateRange?.[0] || values.startDate,
        endDate: values.dateRange?.[1] || values.endDate,
      };

      if (mode === 'create') {
        await createStocktake.mutateAsync(submitData);
        Message.success('创建成功');
      } else if (id) {
        await updateStocktake.mutateAsync({ id: Number(id), data: submitData });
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
          <h2 style={{ margin: 0 }}>{mode === 'create' ? '新建盘点' : '编辑盘点'}</h2>
        </Space>
      </Card>

      <Card>
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onChange={handleFormChange}>
          <FormItem
            label="盘点名称"
            field="name"
            rules={[{ required: true, message: '请输入盘点名称' }]}
          >
            <Input placeholder="请输入盘点名称…" maxLength={100} allowClear />
          </FormItem>

          <FormItem
            label="部门"
            field="deptId"
            rules={[{ required: true, message: '请选择部门' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入部门ID…" />
          </FormItem>

          <FormItem label="负责人" field="managerId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入负责人ID…" />
          </FormItem>

          <FormItem label="分类" field="categoryId">
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入分类ID（可选）…" />
          </FormItem>

          <FormItem
            label="盘点日期范围"
            field="dateRange"
            rules={[{ required: true, message: '请选择盘点日期范围' }]}
          >
            <RangePicker style={{ width: '100%' }} placeholder={['开始日期', '结束日期']} />
          </FormItem>

          <FormItem>
            <Space>
              <Button
                type="primary"
                icon={<IconSave />}
                onClick={handleSubmit}
                loading={createStocktake.isPending || updateStocktake.isPending}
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

export default StocktakeForm;
