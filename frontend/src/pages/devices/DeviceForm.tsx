import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Card,
  Space,
  InputNumber,
  Spin,
} from '@arco-design/web-react';
import { IconSave, IconArrowLeft } from '@arco-design/web-react/icon';
import { Link, useHistory } from 'react-router-dom';
import { useDeviceById, useCreateDevice, useUpdateDevice } from '../../hooks/useDevices';
import type { CreateDeviceRequest, DeviceStatus } from '../../api/device';

interface DeviceFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

const statusOptions: { label: string; value: DeviceStatus }[] = [
  { label: '使用中', value: 'in_use' },
  { label: '闲置', value: 'idle' },
  { label: '维修中', value: 'maintenance' },
  { label: '已报废', value: 'scrapped' },
  { label: '已借出', value: 'lent' },
];

export function DeviceForm({ mode, id }: DeviceFormProps) {
  const history = useHistory();
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);

  const { data: deviceData, isLoading: isLoadingDevice } = useDeviceById(id || '');
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();

  const isEdit = mode === 'edit';
  const title = isEdit ? '编辑设备' : '新增设备';
  const isSubmitting = createDevice.isPending || updateDevice.isPending;

  useEffect(() => {
    if (isEdit && deviceData?.data) {
      const device = deviceData.data;
      form.setFieldsValue({
        ...device,
        purchaseDate: device.purchaseDate,
        warrantyExpireDate: device.warrantyExpireDate,
      });
    }
  }, [isEdit, deviceData, form]);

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
      const data: CreateDeviceRequest = {
        ...values,
        purchaseDate: values.purchaseDate,
        warrantyExpireDate: values.warrantyExpireDate,
      };

      if (isEdit && id) {
        updateDevice.mutate({ id, data });
      } else {
        createDevice.mutate(data);
      }

      setIsDirty(false);
      history.push('/devices');
    } catch (error) {
      // Form validation failed
    }
  };

  const handleCancel = () => {
    history.push('/devices');
  };

  if (isEdit && isLoadingDevice) {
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
          <Link to="/devices" style={{ textDecoration: 'none' }}>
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
          label="设备名称"
          field="name"
          rules={[{ required: true, message: '请输入设备名称' }]}
        >
          <Input placeholder="请输入设备名称…" />
        </Form.Item>

        <Form.Item
          label="资产编号"
          field="assetNo"
          rules={[{ required: true, message: '请输入资产编号' }]}
        >
          <Input placeholder="请输入资产编号…" disabled={isEdit} />
        </Form.Item>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="分类"
            field="category"
            rules={[{ required: true, message: '请输入分类' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="如：笔记本、台式机、服务器" />
          </Form.Item>

          <Form.Item
            label="品牌"
            field="brand"
            rules={[{ required: true, message: '请输入品牌' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="如：Apple、Dell、联想" />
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
            label="序列号"
            field="serialNumber"
            rules={[{ required: true, message: '请输入序列号' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="请输入序列号…" />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="状态"
            field="status"
            rules={[{ required: true, message: '请选择状态' }]}
            style={{ flex: 1 }}
          >
            <Select placeholder="请选择状态…" options={statusOptions} />
          </Form.Item>

          <Form.Item
            label="价格（元）"
            field="price"
            rules={[{ required: true, message: '请输入价格' }]}
            style={{ flex: 1 }}
          >
            <InputNumber placeholder="请输入价格…" min={0} style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="部门"
            field="department"
            rules={[{ required: true, message: '请输入部门' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="如：技术部、财务部" />
          </Form.Item>

          <Form.Item
            label="负责人"
            field="owner"
            rules={[{ required: true, message: '请输入负责人' }]}
            style={{ flex: 1 }}
          >
            <Input placeholder="请输入负责人…" />
          </Form.Item>
        </Space>

        <Space size={16} style={{ display: 'flex' }}>
          <Form.Item
            label="购买日期"
            field="purchaseDate"
            rules={[{ required: true, message: '请选择购买日期' }]}
            style={{ flex: 1 }}
          >
            <DatePicker placeholder="请选择购买日期…" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="保修到期日"
            field="warrantyExpireDate"
            rules={[{ required: true, message: '请选择保修到期日' }]}
            style={{ flex: 1 }}
          >
            <DatePicker placeholder="请选择保修到期日…" style={{ width: '100%' }} />
          </Form.Item>
        </Space>

        <Form.Item
          label="存放位置"
          field="location"
          rules={[{ required: true, message: '请输入存放位置' }]}
        >
          <Input placeholder="如：A座301" />
        </Form.Item>

        <Form.Item label="备注" field="description">
          <Input.TextArea placeholder="请输入备注信息…" rows={3} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" icon={<IconSave />} onClick={handleSubmit}>
              保存
            </Button>
            <Link to="/devices" style={{ textDecoration: 'none' }}>
              <Button>取消</Button>
            </Link>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default DeviceForm;
