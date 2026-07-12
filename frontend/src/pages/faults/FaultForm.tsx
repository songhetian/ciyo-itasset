import React, { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Space,
  Spin,
} from '@arco-design/web-react';
import { IconSave, IconArrowLeft } from '@arco-design/web-react/icon';
import { Link, useHistory } from 'react-router-dom';
import { useFaultById, useCreateFault, useUpdateFault } from '../../hooks/useFaults';
import type { CreateFaultRequest, FaultSeverity } from '../../api/fault';

interface FaultFormProps {
  mode: 'create' | 'edit';
  id?: string;
}

const severityOptions: { label: string; value: FaultSeverity }[] = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'critical' },
];

export function FaultForm({ mode, id }: FaultFormProps) {
  const history = useHistory();
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);

  const { data: faultData, isLoading: isLoadingFault } = useFaultById(id || '');
  const createFault = useCreateFault();
  const updateFault = useUpdateFault();

  const isEdit = mode === 'edit';
  const title = isEdit ? '编辑故障' : '上报故障';
  const isSubmitting = createFault.isPending || updateFault.isPending;

  useEffect(() => {
    if (isEdit && faultData?.data) {
      const fault = faultData.data;
      form.setFieldsValue({
        title: fault.title,
        deviceId: fault.deviceId,
        severity: fault.severity,
        description: fault.description,
      });
    }
  }, [isEdit, faultData, form]);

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
      const data: CreateFaultRequest = {
        title: values.title,
        deviceId: values.deviceId,
        severity: values.severity,
        description: values.description,
      };

      if (isEdit && id) {
        updateFault.mutate({ id, data });
      } else {
        createFault.mutate(data);
      }

      setIsDirty(false);
      history.push('/faults');
    } catch (error) {
      // Form validation failed
    }
  };

  const handleCancel = () => {
    history.push('/faults');
  };

  if (isEdit && isLoadingFault) {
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
          <Link to="/faults" style={{ textDecoration: 'none' }}>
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
          label="故障标题"
          field="title"
          rules={[{ required: true, message: '请输入故障标题' }]}
        >
          <Input placeholder="请简要描述故障问题…" />
        </Form.Item>

        <Form.Item
          label="设备ID"
          field="deviceId"
          rules={[{ required: true, message: '请输入设备ID' }]}
        >
          <Input placeholder="请输入设备ID…" disabled={isEdit} />
        </Form.Item>

        <Form.Item
          label="严重程度"
          field="severity"
          rules={[{ required: true, message: '请选择严重程度' }]}
        >
          <Select placeholder="请选择严重程度…" options={severityOptions} />
        </Form.Item>

        <Form.Item
          label="故障描述"
          field="description"
          rules={[{ required: true, message: '请输入故障描述' }]}
        >
          <Input.TextArea placeholder="请详细描述故障现象和情况…" rows={6} />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button type="primary" icon={<IconSave />} onClick={handleSubmit}>
              提交
            </Button>
            <Link to="/faults" style={{ textDecoration: 'none' }}>
              <Button>取消</Button>
            </Link>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}

export default FaultForm;
