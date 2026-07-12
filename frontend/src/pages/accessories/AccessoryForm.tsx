import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Space,
  InputNumber,
  Spin,
} from '@arco-design/web-react';
import { IconSave, IconArrowLeft } from '@arco-design/web-react/icon';
import { Link, useHistory } from 'react-router-dom';
import { useAccessoryById, useCreateAccessory, useUpdateAccessory } from '../../hooks/useAccessories';
import type { CreateAccessoryRequest, AccessoryCategory } from '../../api/accessory';

interface AccessoryFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

const categoryOptions: { label: string; value: AccessoryCategory }[] = [
  { label: '鼠标', value: 'mouse' },
  { label: '键盘', value: 'keyboard' },
  { label: '充电器', value: 'charger' },
  { label: '数据线', value: 'cable' },
  { label: '电脑包', value: 'bag' },
  { label: '支架', value: 'stand' },
  { label: '耳机', value: 'headphone' },
  { label: '其他', value: 'other' },
];

export function AccessoryForm({ mode, id }: AccessoryFormProps) {
  const history = useHistory();
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);

  const { data: accessoryData, isLoading: isLoadingAccessory } = useAccessoryById(id || '');
  const createAccessory = useCreateAccessory();
  const updateAccessory = useUpdateAccessory();

  const isEdit = mode === 'edit';
  const title = isEdit ? '编辑配件' : '新增配件';
  const isSubmitting = createAccessory.isPending || updateAccessory.isPending;

  useEffect(() => {
    if (isEdit && accessoryData?.data) {
      form.setFieldsValue(accessoryData.data);
    }
  }, [isEdit, accessoryData, form]);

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
      const data: CreateAccessoryRequest = {
        ...values,
      };

      if (isEdit && id) {
        updateAccessory.mutate({ id, data });
      } else {
        createAccessory.mutate(data);
      }

      setIsDirty(false);
      history.push('/accessories');
    } catch (error) {
      // Form validation failed
    }
  };

  const handleCancel = () => {
    history.push('/accessories');
  };

  if (isEdit && isLoadingAccessory) {
    return (
      <Card>
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/accessories" style={{ textDecoration: 'none' }}>
            <Button icon={<IconArrowLeft />}>
              返回
            </Button>
          </Link>
          <h1 style={{ margin: 0 }}>{title}</h1>
        </Space>
      </div>

      <Form
        form={form}
        layout="vertical"
        autoComplete="off"
        style={{ maxWidth: 800 }}
        onChange={handleFormChange}
      >
        <Form.Item
          label="配件名称"
          field="name"
          rules={[{ required: true, message: '请输入配件名称' }]}
        >
          <Input placeholder="请输入配件名称…" />
        </Form.Item>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="分类"
            field="category"
            rules={[{ required: true, message: '请选择分类' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="请选择分类…" options={categoryOptions} />
          </Form.Item>

          <Form.Item
            label="品牌"
            field="brand"
            rules={[{ required: true, message: '请输入品牌' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="如：Logitech、Apple" />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="型号"
            field="model"
            rules={[{ required: true, message: '请输入型号' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="请输入型号…" />
          </Form.Item>

          <Form.Item
            label="规格"
            field="spec"
            style={{ flex: 1 }}
          >
            <Input placeholder="如：蓝牙/USB双模" />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="库存"
            field="stock"
            rules={[{ required: true, message: '请输入库存数量' }]}
            style={{ flex: 1 }}
          >
            <InputNumber placeholder="请输入库存数量…" min={0} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="预警阈值"
            field="warningThreshold"
            rules={[{ required: true, message: '请输入预警阈值' }]}
            style={{ flex: 1 }}
          >
            <InputNumber placeholder="库存低于此值预警" min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="单位"
            field="unit"
            rules={[{ required: true, message: '请输入单位' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="如：个、件、套" />
          </Form.Item>

          <Form.Item
            label="单价（元）"
            field="price"
            rules={[{ required: true, message: '请输入单价' }]}
            style={{ flex: 1 }}
          >
            <InputNumber placeholder="请输入单价…" min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Form.Item label="备注" field="description">
          <Input.TextArea placeholder="请输入备注信息…" rows={3} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" icon={<IconSave />} onClick={handleSubmit}>
              保存
            </Button>
            <Link to="/accessories" style={{ textDecoration: 'none' }}>
              <Button>取消</Button>
            </Link>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default AccessoryForm;