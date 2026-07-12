import auth, { AuthParams } from '@/utils/authentication';
import { useEffect, useMemo, useState } from 'react';

export type IRoute = AuthParams & {
  name: string;
  key: string;
  // 当前页是否展示面包屑
  breadcrumb?: boolean;
  children?: IRoute[];
  // 当前路由是否渲染菜单项，为 true 的话不会在菜单中显示，但可通过路由地址访问。
  ignore?: boolean;
};

export const routes: IRoute[] = [
  {
    name: 'menu.dashboard',
    key: 'dashboard',
    children: [
      {
        name: 'menu.dashboard.workplace',
        key: 'dashboard/workplace',
      },
      {
        name: 'menu.dashboard.monitor',
        key: 'dashboard/monitor',
        requiredPermissions: [
          { resource: 'menu.dashboard.monitor', actions: ['write'] },
        ],
      },
    ],
  },
  {
    name: 'menu.visualization',
    key: 'visualization',
    children: [
      {
        name: 'menu.visualization.dataAnalysis',
        key: 'visualization/data-analysis',
        requiredPermissions: [
          { resource: 'menu.visualization.dataAnalysis', actions: ['read'] },
        ],
      },
      {
        name: 'menu.visualization.multiDimensionDataAnalysis',
        key: 'visualization/multi-dimension-data-analysis',
        requiredPermissions: [
          {
            resource: 'menu.visualization.dataAnalysis',
            actions: ['read', 'write'],
          },
          {
            resource: 'menu.visualization.multiDimensionDataAnalysis',
            actions: ['write'],
          },
        ],
        oneOfPerm: true,
      },
    ],
  },
  {
    name: 'menu.asset',
    key: 'asset',
    children: [
      {
        name: 'menu.asset.device',
        key: 'devices',
      },
      {
        name: 'menu.asset.deviceCreate',
        key: 'devices/create',
        ignore: true,
      },
      {
        name: 'menu.asset.deviceEdit',
        key: 'devices/edit',
        ignore: true,
      },
      {
        name: 'menu.asset.accessory',
        key: 'accessories',
      },
      {
        name: 'menu.asset.accessoryCreate',
        key: 'accessories/create',
        ignore: true,
      },
      {
        name: 'menu.asset.accessoryDetail',
        key: 'accessories/detail',
        ignore: true,
      },
      {
        name: 'menu.asset.accessoryEdit',
        key: 'accessories/edit',
        ignore: true,
      },
      {
        name: 'menu.asset.model',
        key: 'models',
      },
      {
        name: 'menu.asset.brand',
        key: 'brands',
      },
      {
        name: 'menu.asset.brandCreate',
        key: 'brands/create',
        ignore: true,
      },
      {
        name: 'menu.asset.brandEdit',
        key: 'brands/edit',
        ignore: true,
      },
      {
        name: 'menu.asset.category',
        key: 'categories',
      },
    ],
  },
  {
    name: 'menu.fault',
    key: 'fault',
    children: [
      {
        name: 'menu.fault.list',
        key: 'faults',
      },
      {
        name: 'menu.fault.create',
        key: 'faults/create',
        ignore: true,
      },
      {
        name: 'menu.fault.edit',
        key: 'faults/edit',
        ignore: true,
      },
    ],
  },
  {
    name: 'menu.repair',
    key: 'repair',
    children: [
      {
        name: 'menu.repair.list',
        key: 'repairs',
      },
      {
        name: 'menu.repair.create',
        key: 'repairs/create',
        ignore: true,
      },
      {
        name: 'menu.repair.edit',
        key: 'repairs/edit',
        ignore: true,
      },
    ],
  },
  {
    name: 'menu.business',
    key: 'business',
    children: [
      {
        name: 'menu.business.apply',
        key: 'applications',
      },
      {
        name: 'menu.business.applyDetail',
        key: 'applications/detail',
        ignore: true,
      },
      {
        name: 'menu.business.allocation',
        key: 'allocations',
      },
      {
        name: 'menu.business.stocktake',
        key: 'stocktakes',
      },
      {
        name: 'menu.business.deviceUpgrade',
        key: 'device-upgrades',
      },
    ],
  },
  {
    name: 'menu.system',
    key: 'system',
    children: [
      {
        name: 'menu.system.dept',
        key: 'depts',
      },
      {
        name: 'menu.system.user',
        key: 'users',
      },
      {
        name: 'menu.system.role',
        key: 'roles',
      },
      {
        name: 'menu.system.menu',
        key: 'menus',
      },
      {
        name: 'menu.system.post',
        key: 'posts',
      },
      {
        name: 'menu.system.dict',
        key: 'dict-types',
      },
      {
        name: 'menu.system.config',
        key: 'configs',
      },
      {
        name: 'menu.system.operationLog',
        key: 'operation-logs',
      },
      {
        name: 'menu.system.loginLog',
        key: 'login-logs',
      },
      {
        name: 'menu.system.customField',
        key: 'custom-fields',
      },
      {
        name: 'menu.system.customForm',
        key: 'custom-forms',
      },
      {
        name: 'menu.system.file',
        key: 'sys-files',
      },
    ],
  },
  {
    name: 'menu.monitor',
    key: 'monitor',
    children: [
      {
        name: 'menu.monitor.job',
        key: 'jobs',
      },
      {
        name: 'menu.monitor.jobLog',
        key: 'job-logs',
      },
    ],
  },
  {
    name: 'menu.notice',
    key: 'notice',
    children: [
      {
        name: 'menu.notice.announcement',
        key: 'announcements',
      },
    ],
  },
  {
    name: 'menu.message',
    key: 'message',
    children: [
      {
        name: 'menu.message.list',
        key: 'msgs',
      },
      {
        name: 'menu.message.template',
        key: 'msg-templates',
      },
    ],
  },
  {
    name: 'menu.list',
    key: 'list',
    children: [
      {
        name: 'menu.list.searchTable',
        key: 'list/search-table',
      },
      {
        name: 'menu.list.cardList',
        key: 'list/card',
      },
    ],
  },
  {
    name: 'menu.form',
    key: 'form',
    children: [
      {
        name: 'menu.form.group',
        key: 'form/group',
        requiredPermissions: [
          { resource: 'menu.form.group', actions: ['read', 'write'] },
        ],
      },
      {
        name: 'menu.form.step',
        key: 'form/step',
        requiredPermissions: [
          { resource: 'menu.form.step', actions: ['read'] },
        ],
      },
    ],
  },
  {
    name: 'menu.profile',
    key: 'profile',
    children: [
      {
        name: 'menu.profile.basic',
        key: 'profile/basic',
      },
    ],
  },

  {
    name: 'menu.result',
    key: 'result',
    children: [
      {
        name: 'menu.result.success',
        key: 'result/success',
        breadcrumb: false,
      },
      {
        name: 'menu.result.error',
        key: 'result/error',
        breadcrumb: false,
      },
    ],
  },
  {
    name: 'menu.exception',
    key: 'exception',
    children: [
      {
        name: 'menu.exception.403',
        key: 'exception/403',
      },
      {
        name: 'menu.exception.404',
        key: 'exception/404',
      },
      {
        name: 'menu.exception.500',
        key: 'exception/500',
      },
    ],
  },
  {
    name: 'menu.user',
    key: 'user',
    children: [
      {
        name: 'menu.user.info',
        key: 'user/info',
      },
      {
        name: 'menu.user.setting',
        key: 'user/setting',
      },
    ],
  },
];

export const getName = (path: string, routes) => {
  return routes.find((item) => {
    const itemPath = `/${item.key}`;
    if (path === itemPath) {
      return item.name;
    } else if (item.children) {
      return getName(path, item.children);
    }
  });
};

export const generatePermission = (role: string) => {
  const actions = role === 'admin' ? ['*'] : ['read'];
  const result = {};
  routes.forEach((item) => {
    if (item.children) {
      item.children.forEach((child) => {
        result[child.name] = actions;
      });
    }
  });
  return result;
};

const useRoute = (userPermission): [IRoute[], string] => {
  const filterRoute = (routes: IRoute[], arr = []): IRoute[] => {
    if (!routes.length) {
      return [];
    }
    for (const route of routes) {
      const { requiredPermissions, oneOfPerm } = route;
      let visible = true;
      if (requiredPermissions) {
        visible = auth({ requiredPermissions, oneOfPerm }, userPermission);
      }

      if (!visible) {
        continue;
      }
      if (route.children && route.children.length) {
        const newRoute = { ...route, children: [] };
        filterRoute(route.children, newRoute.children);
        if (newRoute.children.length) {
          arr.push(newRoute);
        }
      } else {
        arr.push({ ...route });
      }
    }

    return arr;
  };

  const [permissionRoute, setPermissionRoute] = useState(routes);

  useEffect(() => {
    const newRoutes = filterRoute(routes);
    setPermissionRoute(newRoutes);
  }, [JSON.stringify(userPermission)]);

  const defaultRoute = useMemo(() => {
    const first = permissionRoute[0];
    if (first) {
      const firstRoute = first?.children?.[0]?.key || first.key;
      return firstRoute;
    }
    return '';
  }, [permissionRoute]);

  return [permissionRoute, defaultRoute];
};

export default useRoute;
