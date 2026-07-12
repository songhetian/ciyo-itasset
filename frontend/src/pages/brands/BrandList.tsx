import { Table,
  Button,
  Input,
  Space,
  Card,
  Pagination,
  Popconfirm,
  Spin,
  Empty,
} from '@arco-design/web-react';
import { IconPlus, IconDelete, IconEdit } from '@arco-design/web-react/icon';
import { Link } from 'react-router-dom';
import { useBrands, useDeleteBrand } from '../../hooks/useBrands';
import type { Brand } from '../../api/brand';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

interface BrandListParams {
  keyword: string;
  pageNum: number;
  pageSize: number;
}

export function BrandList() {
  const [params, setParams] = useSearchParams<BrandListParams>({
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  });

  const { data, isLoading } = useBrands({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: params.keyword || undefined,
  });

  const deleteBrand = useDeleteBrand();

  const brands = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '品牌名称',
      dataIndex: 'name',
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'description',
      ellipsis: true,
      render: (desc: string | null) => desc || '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 160,
      fixed: 'right' as const,
      render: (_: unknown, record: Brand) => (
        <Space>
          <Link to={`/brands/edit/${record.id}`} style={{ textDecoration: 'none' }}>
            <Button type="text" icon={<IconEdit />}>
              编辑
            </Button>
          </Link>
          <Popconfirm
            title="确认删除"
            content={`确定要删除品牌 "${record.name}" 吗？`}
            onOk={() => deleteBrand.mutate(record.id)}
          >
            <Button type="text" status="danger" icon={<IconDelete />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handlePageChange = (page: number, size?: number) => {
    setParams({
      pageNum: page,
      ...(size && size !== params.pageSize ? { pageSize: size } : {}),
    });
  };

  const handleSearch = (value: string) => {
    setParams({ keyword: value, pageNum: 1 });
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>品牌管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索品牌名称"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Link to="/brands/create" style={{ textDecoration: 'none' }}>
            <Button type="primary" icon={<IconPlus />}>
              新增品牌
            </Button>
          </Link>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : brands.length === 0 ? (
        <Empty description="暂无数据" />
      ) : (
        <>
          <Table
            columns={columns}
            data={brands}
            rowKey="id"
            pagination={false}
            scroll={{ x: 800 }}
          />
          <div style={{ marginTop: 20, textAlign: 'right' }}>
            <Pagination
              total={total}
              current={params.pageNum}
              pageSize={params.pageSize}
              onChange={handlePageChange}
              showTotal
              showJumper
              sizeCanChange
              pageSizeChangeResetCurrent={false}
            />
          </div>
        </>
      )}
    </Card>
  );
}

export default BrandList;
