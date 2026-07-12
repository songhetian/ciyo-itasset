import { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Space,
  Card,
  Pagination,
  Popconfirm,
  Spin,
  Empty,
  Modal,
  Upload,
  Message,
} from '@arco-design/web-react';
import { IconUpload, IconDelete, IconDownload } from '@arco-design/web-react/icon';
import { useSysFiles, useDeleteSysFile, useUploadFile } from '../../hooks/useSysFiles';
import type { SysFile } from '../../api/sys-file';
import { useSearchParams } from '../../hooks/useSearchParams';
import { formatDateTime } from '../../utils/formatDate';

interface SysFileListParams {
  keyword: string;
  pageNum: number;
  pageSize: number;
}

function formatFileSize(size: number | null): string {
  if (!size) return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export function SysFileList() {
  const [params, setParams] = useSearchParams<SysFileListParams>({
    keyword: '',
    pageNum: 1,
    pageSize: 20,
  });
  const [uploadVisible, setUploadVisible] = useState(false);

  const { data, isLoading, refetch } = useSysFiles({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    originName: params.keyword || undefined,
  });

  const deleteSysFile = useDeleteSysFile();
  const uploadFile = useUploadFile();

  const files = data?.data.list || [];
  const total = data?.data.total || 0;

  const columns = [
    {
      title: '文件名',
      dataIndex: 'originName',
      width: 250,
      ellipsis: true,
      render: (name: string | null) => name || '-',
    },
    {
      title: '文件大小',
      dataIndex: 'fileSize',
      width: 120,
      render: (size: number | null) => formatFileSize(size),
    },
    {
      title: '文件类型',
      dataIndex: 'fileType',
      width: 180,
      render: (type: string | null) => type || '-',
    },
    {
      title: '上传人',
      dataIndex: 'createBy',
      width: 120,
      render: (by: number | null) => (by ? `用户${by}` : '-'),
    },
    {
      title: '上传时间',
      dataIndex: 'createTime',
      width: 180,
      render: (time: string | null) => formatDateTime(time),
    },
    {
      title: '操作',
      width: 180,
      fixed: 'right' as const,
      render: (_: unknown, record: SysFile) => (
        <Space>
          <Button
            type="text"
            icon={<IconDownload />}
            onClick={() => Message.info('下载功能开发中')}
          >
            下载
          </Button>
          <Popconfirm
            title="确认删除"
            content={`确定要删除文件 "${record.originName}" 吗？`}
            onOk={() => deleteSysFile.mutate(record.id)}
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

  const handleUpload = (fileList: any[]) => {
    if (fileList.length > 0) {
      const file = fileList[0];
      uploadFile.mutate(
        {
          originName: file.name,
          fileSize: file.size,
          fileType: file.type,
          fileExt: file.name.split('.').pop(),
        },
        {
          onSuccess: () => {
            Message.success('上传成功');
            setUploadVisible(false);
            refetch();
          },
          onError: (err: any) => {
            const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
            Message.error(`上传失败：${msg}`);
          },
        }
      );
    }
  };

  return (
    <Card>
      <div style={{ marginBottom: 20 }}>
        <Space>
          <h1 style={{ margin: 0 }}>文件管理</h1>
        </Space>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Space wrap>
          <Input.Search
            placeholder="搜索文件名"
            value={params.keyword}
            onChange={(v) => setParams({ keyword: v })}
            onSearch={handleSearch}
            style={{ width: 240 }}
            allowClear
          />
          <Button type="primary" icon={<IconUpload />} onClick={() => setUploadVisible(true)}>
            上传文件
          </Button>
        </Space>
      </div>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : files.length === 0 ? (
        <Empty
          description={params.keyword ? '没有找到匹配的结果' : '暂无数据'}
        >
          {!params.keyword && (
            <Button type="primary" icon={<IconUpload />} onClick={() => setUploadVisible(true)}>
              上传文件
            </Button>
          )}
          {params.keyword && (
            <Button onClick={() => setParams({ keyword: '', pageNum: 1 })}>
              重置筛选
            </Button>
          )}
        </Empty>
      ) : (
        <>
          <Table
            columns={columns}
            data={files}
            rowKey="id"
            pagination={false}
            scroll={{ x: 1000 }}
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

      <Modal
        title="上传文件"
        visible={uploadVisible}
        onOk={() => setUploadVisible(false)}
        onCancel={() => setUploadVisible(false)}
        okText="确定"
        cancelText="取消"
        footer={null}
      >
        <Upload
          drag
          multiple
          autoUpload={false}
          onChange={(_, fileList) => handleUpload(fileList)}
          tip="支持拖拽上传，仅 mock 上传文件信息"
        />
      </Modal>
    </Card>
  );
}

export default SysFileList;
