import React, { useState, useEffect } from 'react';
import {
  Modal,
  Tree,
  Radio,
  Spin,
  Message,
  Space,
  Typography,
} from '@arco-design/web-react';
import { useMenuTree } from '../../hooks/useMenus';
import { useRoleMenus, useAssignRoleMenus } from '../../hooks/useRolePermissions';
import type { Menu } from '../../api/menu';

const RadioGroup = Radio.Group;
const { Text } = Typography;

interface RolePermissionModalProps {
  visible: boolean;
  roleId: number | null;
  roleName: string;
  onClose: () => void;
}

const DATA_SCOPE_OPTIONS = [
  { label: '全部数据权限', value: 'all' },
  { label: '本部门数据权限', value: 'dept' },
  { label: '本部门及子部门数据权限', value: 'dept_and_child' },
  { label: '仅本人数据权限', value: 'self' },
];

export function RolePermissionModal({ visible, roleId, roleName, onClose }: RolePermissionModalProps) {
  const [checkedKeys, setCheckedKeys] = useState<string[]>([]);
  const [dataScope, setDataScope] = useState('all');

  const { data: menuTreeData, isLoading: menuLoading } = useMenuTree();
  const { data: roleMenusData, isLoading: roleMenusLoading } = useRoleMenus(roleId || 0);
  const assignMenus = useAssignRoleMenus();

  const menus = menuTreeData?.data || [];
  const roleMenuIds = roleMenusData?.data || [];

  useEffect(() => {
    if (visible && roleMenuIds.length > 0) {
      setCheckedKeys(roleMenuIds.map(String));
    } else if (!visible) {
      setCheckedKeys([]);
      setDataScope('all');
    }
  }, [visible, roleMenuIds]);

  const handleSubmit = async () => {
    if (!roleId) return;
    try {
      await assignMenus.mutateAsync({
        roleId,
        menuIds: checkedKeys.map(Number),
      });
      Message.success('权限配置保存成功');
      onClose();
    } catch (err: any) {
      const msg = err?.response?.data?.msg || err?.message || '服务器异常，请稍后重试';
      Message.error(`保存失败：${msg}`);
    }
  };

  const treeData = buildTreeData(menus);

  return (
    <Modal
      title={`配置权限 - ${roleName || ''}`}
      visible={visible}
      onOk={handleSubmit}
      onCancel={onClose}
      okText="保存"
      cancelText="取消"
      style={{ width: 600 }}
      confirmLoading={assignMenus.isPending}
    >
      {(menuLoading || roleMenusLoading) ? (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin tip="加载中…" />
        </div>
      ) : (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Text bold style={{ display: 'block', marginBottom: 12 }}>
              菜单权限
            </Text>
            <Tree
              checkable
              checkedKeys={checkedKeys}
              onCheck={(keys: string[]) => setCheckedKeys(keys)}
              treeData={treeData}
              fieldNames={{
                key: 'id',
                title: 'title',
                children: 'children',
              }}
              style={{ maxHeight: 400, overflow: 'auto' }}
            />
          </div>

          <div>
            <Text bold style={{ display: 'block', marginBottom: 12 }}>
              数据权限范围
            </Text>
            <RadioGroup
              value={dataScope}
              onChange={setDataScope}
              direction="vertical"
            >
              {DATA_SCOPE_OPTIONS.map((opt) => (
                <Radio key={opt.value} value={opt.value}>
                  {opt.label}
                </Radio>
              ))}
            </RadioGroup>
          </div>
        </Space>
      )}
    </Modal>
  );
}

function buildTreeData(menus: Menu[]): any[] {
  return menus.map((menu) => ({
    id: String(menu.id),
    title: (
      <span>
        {menu.menuName}
        {menu.menuType === 'F' && (
          <span style={{ color: 'var(--color-text-3)', marginLeft: 8, fontSize: 12 }}>
            ({menu.perms || '按钮'})
          </span>
        )}
      </span>
    ),
    children: menu.children ? buildTreeData(menu.children) : undefined,
  }));
}

export default RolePermissionModal;
