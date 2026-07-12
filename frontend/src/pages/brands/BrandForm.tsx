import { useEffect, useState } from 'react';
import {
  Form,
  Input,
  Button,
  Card,
  Space,
  Spin,
} from '@arco-design/web-react';
import { IconSave, IconArrowLeft } from '@arco-design/web-react/icon';
import { Link, useHistory } from 'react-router-dom';
import { useBrandById, useCreateBrand, useUpdateBrand } from '../../hooks/useBrands';
import type { CreateBrandRequest } from '../../api/brand';

interface BrandFormProps {
  mode: 'create' | 'edit';
  id?: number;
}

const FormItem = Form.Item;

export function BrandForm({ mode, id }: BrandFormProps) {
  const history = useHistory();
  const [form] = Form.useForm();
  const [isDirty, setIsDirty] = useState(false);

  const { data: brandData, isLoading: isLoadingBrand } = useBrandById(id ?? null);
  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();

  const isEdit = mode === 'edit';
  const title = isEdit ? '编辑品牌' : '新增品牌';

  useEffect(() => {
    if (isEdit && brandData?.data) {
      form.setFieldsValue(brandData.data);
    }
  }, [isEdit, brandData, form]);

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
      const data: CreateBrandRequest = {
        name: values.name,
        description: values.description,
      };

      if (isEdit && id) {
        updateBrand.mutate({ id, data });
      } else {
        createBrand.mutate(data);
      }
      setIsDirty(false);
      history.push('/brands');
    } catch (error) {
      // validation failed
    }
  };

  const isLoading = isEdit ? isLoadingBrand : false;
  const isSubmitting = createBrand.isPending || updateBrand.isPending;

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <Link to="/brands" style={{ textDecoration: 'none' }}>
            <Button icon={<IconArrowLeft />}>
              返回
            </Button>
          </Link>
          <h1 style={{ margin: 0 }}>{title}</h1>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : (
        <Form form={form} layout="vertical" style={{ maxWidth: 600 }} onChange={handleFormChange}>
          <FormItem
            label="品牌名称"
            field="name"
            rules={[{ required: true, message: '请输入品牌名称' }]}
          >
            <Input placeholder="请输入品牌名称…" maxLength={100} allowClear />
          </FormItem>

          <FormItem label="描述" field="description">
            <Input.TextArea
              placeholder="请输入品牌描述…"
              rows={4}
              maxLength={500}
              allowClear
            />
          </FormItem>

          <FormItem>
            <Space>
              <Button
                type="primary"
                icon={<IconSave />}
                loading={isSubmitting}
                onClick={handleSubmit}
              >
                保存
              </Button>
              <Link to="/brands" style={{ textDecoration: 'none' }}>
                <Button>取消</Button>
              </Link>
            </Space>
          </FormItem>
        </Form>
      )}
    </Card>
  );
}

export default BrandForm;
