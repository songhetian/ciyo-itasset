import { BrowserRouter as Router, Route, Switch, Redirect } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Spin } from '@arco-design/web-react';
import Layout from './pages/layout';
import { useStore } from './store';
import { useMe } from './hooks/useAuth';
import { getToken } from './lib/request';

const Login = lazy(() => import('./pages/login'));
const DashboardWorkplace = lazy(() => import('./pages/dashboard/workplace'));
const DashboardMonitor = lazy(() => import('./pages/dashboard/monitor'));
const Exception403 = lazy(() => import('./pages/exception/403'));
const Exception404 = lazy(() => import('./pages/exception/404'));
const Exception500 = lazy(() => import('./pages/exception/500'));
const DeviceList = lazy(() => import('./pages/devices/DeviceList'));
const DeviceForm = lazy(() => import('./pages/devices/DeviceForm'));
const DeviceDetail = lazy(() => import('./pages/devices/DeviceDetail'));
const AccessoryList = lazy(() => import('./pages/accessories/AccessoryList'));
const AccessoryForm = lazy(() => import('./pages/accessories/AccessoryForm'));
const AccessoryDetail = lazy(() => import('./pages/accessories/AccessoryDetail'));
const FaultList = lazy(() => import('./pages/faults/FaultList'));
const FaultForm = lazy(() => import('./pages/faults/FaultForm'));
const FaultDetail = lazy(() => import('./pages/faults/FaultDetail'));
const RepairList = lazy(() => import('./pages/repairs/RepairList'));
const RepairForm = lazy(() => import('./pages/repairs/RepairForm'));
const RepairDetail = lazy(() => import('./pages/repairs/RepairDetail'));
const BrandList = lazy(() => import('./pages/brands/BrandList'));
const BrandForm = lazy(() => import('./pages/brands/BrandForm'));
const CategoryList = lazy(() => import('./pages/categories/CategoryList'));
const DeptList = lazy(() => import('./pages/depts/DeptList'));
const UserList = lazy(() => import('./pages/users/UserList'));
const RoleList = lazy(() => import('./pages/roles/RoleList'));
const ModelList = lazy(() => import('./pages/models/ModelList'));
const ModelDetail = lazy(() => import('./pages/models/ModelDetail'));
const ApplyList = lazy(() => import('./pages/applications/ApplyList'));
const ApplyForm = lazy(() => import('./pages/applications/ApplyForm'));
const ApplyDetail = lazy(() => import('./pages/applications/ApplyDetail'));
const AllocationList = lazy(() => import('./pages/allocations/AllocationList'));
const AllocationForm = lazy(() => import('./pages/allocations/AllocationForm'));
const AllocationDetail = lazy(() => import('./pages/allocations/AllocationDetail'));
const StocktakeList = lazy(() => import('./pages/stocktakes/StocktakeList'));
const StocktakeForm = lazy(() => import('./pages/stocktakes/StocktakeForm'));
const StocktakeDetail = lazy(() => import('./pages/stocktakes/StocktakeDetail'));
const DeviceUpgradeList = lazy(() => import('./pages/device-upgrades/DeviceUpgradeList'));
const DeviceUpgradeForm = lazy(() => import('./pages/device-upgrades/DeviceUpgradeForm'));
const DeviceUpgradeDetail = lazy(() => import('./pages/device-upgrades/DeviceUpgradeDetail'));
const OperationLogList = lazy(() => import('./pages/operation-logs/OperationLogList'));
const DictTypeList = lazy(() => import('./pages/dict-types/DictTypeList'));
const PostList = lazy(() => import('./pages/posts/PostList'));
const AnnouncementList = lazy(() => import('./pages/announcements/AnnouncementList'));
const MenuList = lazy(() => import('./pages/menus/MenuList'));
const MsgTemplateList = lazy(() => import('./pages/msg-templates/MsgTemplateList'));
const CustomFieldList = lazy(() => import('./pages/custom-fields/CustomFieldList'));
const CustomFormList = lazy(() => import('./pages/custom-forms/CustomFormList'));
const MsgList = lazy(() => import('./pages/msgs/MsgList'));
const ConfigList = lazy(() => import('./pages/configs/ConfigList'));
const OperLogList = lazy(() => import('./pages/oper-logs/OperLogList'));
const LoginLogList = lazy(() => import('./pages/login-logs/LoginLogList'));
const JobList = lazy(() => import('./pages/jobs/JobList'));
const JobLogList = lazy(() => import('./pages/job-logs/JobLogList'));
const SysFileList = lazy(() => import('./pages/sys-files/SysFileList'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { userInfo, userLoading, setUserLoading } = useStore();
  const hasToken = !!getToken();
  const { isFetching } = useMe({ enabled: hasToken });

  if (userLoading || isFetching) {
    return (
      <Layout>
        <Spin />
      </Layout>
    );
  }

  const isLoggedIn = !!userInfo.name;

  if (!isLoggedIn) {
    return <Redirect to="/login" />;
  }

  return <Layout>{children}</Layout>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { userInfo } = useStore();
  const hasToken = !!getToken();

  // 有 token 但 userInfo 为空（页面刷新），跳首页让 PrivateRoute 恢复登录状态
  if (hasToken && !userInfo.name) {
    return <Redirect to="/dashboard/workplace" />;
  }

  const isLoggedIn = !!userInfo.name;

  if (isLoggedIn) {
    return <Redirect to="/dashboard/workplace" />;
  }

  return children;
}

export function RouterComponent() {
  return (
    <Router>
      <Suspense fallback={<Spin />}>
        <Switch>
          <Route exact path="/login">
            <PublicRoute>
              <Login />
            </PublicRoute>
          </Route>
          
          <Route path="/dashboard/workplace">
            <PrivateRoute>
              <DashboardWorkplace />
            </PrivateRoute>
          </Route>
          
          <Route path="/dashboard/monitor">
            <PrivateRoute>
              <DashboardMonitor />
            </PrivateRoute>
          </Route>
          
          <Route exact path="/devices">
            <PrivateRoute>
              <DeviceList />
            </PrivateRoute>
          </Route>

          <Route exact path="/devices/create">
            <PrivateRoute>
              <DeviceForm mode="create" />
            </PrivateRoute>
          </Route>
          
          <Route exact path="/devices/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <DeviceForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/devices/:id">
            {({ match }) => (
              <PrivateRoute>
                <DeviceDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>
          
          <Route exact path="/accessories">
            <PrivateRoute>
              <AccessoryList />
            </PrivateRoute>
          </Route>

          <Route exact path="/accessories/create">
            <PrivateRoute>
              <AccessoryForm mode="create" />
            </PrivateRoute>
          </Route>
          
          <Route exact path="/accessories/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <AccessoryForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/accessories/:id">
            {({ match }) => (
              <PrivateRoute>
                <AccessoryDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/faults">
            <PrivateRoute>
              <FaultList />
            </PrivateRoute>
          </Route>

          <Route exact path="/faults/create">
            <PrivateRoute>
              <FaultForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/faults/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <FaultForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/faults/:id">
            {({ match }) => (
              <PrivateRoute>
                <FaultDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/repairs">
            <PrivateRoute>
              <RepairList />
            </PrivateRoute>
          </Route>

          <Route exact path="/repairs/create">
            <PrivateRoute>
              <RepairForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/repairs/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <RepairForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/repairs/:id">
            {({ match }) => (
              <PrivateRoute>
                <RepairDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/brands">
            <PrivateRoute>
              <BrandList />
            </PrivateRoute>
          </Route>

          <Route exact path="/brands/create">
            <PrivateRoute>
              <BrandForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/brands/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <BrandForm mode="edit" id={Number(match?.params.id)} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/categories">
            <PrivateRoute>
              <CategoryList />
            </PrivateRoute>
          </Route>

          <Route exact path="/depts">
            <PrivateRoute>
              <DeptList />
            </PrivateRoute>
          </Route>

          <Route exact path="/users">
            <PrivateRoute>
              <UserList />
            </PrivateRoute>
          </Route>

          <Route exact path="/roles">
            <PrivateRoute>
              <RoleList />
            </PrivateRoute>
          </Route>

          <Route exact path="/models">
            <PrivateRoute>
              <ModelList />
            </PrivateRoute>
          </Route>

          <Route exact path="/models/:id">
            {({ match }) => (
              <PrivateRoute>
                <ModelDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/applications">
            <PrivateRoute>
              <ApplyList />
            </PrivateRoute>
          </Route>

          <Route exact path="/applications/create">
            <PrivateRoute>
              <ApplyForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/applications/:id">
            {({ match }) => (
              <PrivateRoute>
                <ApplyDetail id={match?.params.id ? Number(match.params.id) : undefined} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/allocations">
            <PrivateRoute>
              <AllocationList />
            </PrivateRoute>
          </Route>

          <Route exact path="/allocations/create">
            <PrivateRoute>
              <AllocationForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/allocations/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <AllocationForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/allocations/:id">
            {({ match }) => (
              <PrivateRoute>
                <AllocationDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/stocktakes">
            <PrivateRoute>
              <StocktakeList />
            </PrivateRoute>
          </Route>

          <Route exact path="/stocktakes/create">
            <PrivateRoute>
              <StocktakeForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/stocktakes/edit/:id">
            {({ match }) => (
              <PrivateRoute>
                <StocktakeForm mode="edit" id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/stocktakes/:id">
            {({ match }) => (
              <PrivateRoute>
                <StocktakeDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/device-upgrades">
            <PrivateRoute>
              <DeviceUpgradeList />
            </PrivateRoute>
          </Route>

          <Route exact path="/device-upgrades/create">
            <PrivateRoute>
              <DeviceUpgradeForm mode="create" />
            </PrivateRoute>
          </Route>

          <Route exact path="/device-upgrades/:id">
            {({ match }) => (
              <PrivateRoute>
                <DeviceUpgradeDetail id={match?.params.id} />
              </PrivateRoute>
            )}
          </Route>

          <Route exact path="/operation-logs">
            <PrivateRoute>
              <OperationLogList />
            </PrivateRoute>
          </Route>

          <Route exact path="/oper-logs">
            <PrivateRoute>
              <OperLogList />
            </PrivateRoute>
          </Route>

          <Route exact path="/login-logs">
            <PrivateRoute>
              <LoginLogList />
            </PrivateRoute>
          </Route>
          <Route exact path="/custom-fields">
            <CustomFieldList />
          </Route>
          <Route exact path="/custom-forms">
            <CustomFormList />
          </Route>

          <Route exact path="/jobs">
            <PrivateRoute>
              <JobList />
            </PrivateRoute>
          </Route>

          <Route exact path="/job-logs">
            <PrivateRoute>
              <JobLogList />
            </PrivateRoute>
          </Route>

          <Route exact path="/sys-files">
            <PrivateRoute>
              <SysFileList />
            </PrivateRoute>
          </Route>

          <Route exact path="/dict-types">
            <PrivateRoute>
              <DictTypeList />
            </PrivateRoute>
          </Route>

          <Route exact path="/posts">
            <PrivateRoute>
              <PostList />
            </PrivateRoute>
          </Route>

          <Route exact path="/announcements">
            <PrivateRoute>
              <AnnouncementList />
            </PrivateRoute>
          </Route>

          <Route exact path="/menus">
            <PrivateRoute>
              <MenuList />
            </PrivateRoute>
          </Route>

          <Route exact path="/msgs">
            <PrivateRoute>
              <MsgList />
            </PrivateRoute>
          </Route>

          <Route exact path="/msg-templates">
            <PrivateRoute>
              <MsgTemplateList />
            </PrivateRoute>
          </Route>

          <Route exact path="/configs">
            <PrivateRoute>
              <ConfigList />
            </PrivateRoute>
          </Route>

          <Route exact path="/profile">
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          </Route>
          
          <Route path="/exception/403">
            <Exception403 />
          </Route>
          
          <Route path="/exception/404">
            <Exception404 />
          </Route>
          
          <Route path="/exception/500">
            <Exception500 />
          </Route>
          
          <Route exact path="/">
            <Redirect to="/dashboard/workplace" />
          </Route>
          
          <Route path="*">
            <Exception404 />
          </Route>
        </Switch>
      </Suspense>
    </Router>
  );
}

export { RouterComponent as Router };
export default RouterComponent;
