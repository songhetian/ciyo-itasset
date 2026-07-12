import type { MenuListQuery, MenuResponse, CreateMenuInput, UpdateMenuInput } from './schema.js'
import { BaseService } from '../../lib/base-service.js'
import type { MenuRepository } from './repository.js'

export class MenuService extends BaseService<any, MenuResponse> {
  constructor(repository: MenuRepository) {
    super(repository)
  }

  async getList(params: MenuListQuery): Promise<any> {
    return this.paginate(params, p => (this.repository as MenuRepository).findAll(p))
  }

  async getTree(): Promise<any[]> {
    const menus = await (this.repository as MenuRepository).findAllForTree()
    return this.buildTree(menus)
  }

  private buildTree(menus: any[]): any[] {
    const menuMap = new Map<number, any>()
    const roots: any[] = []

    menus.forEach(menu => {
      menuMap.set(menu.id, { ...menu, children: [] })
    })

    menus.forEach(menu => {
      const node = menuMap.get(menu.id)!
      if (menu.parentId === 0) {
        roots.push(node)
      } else {
        const parent = menuMap.get(menu.parentId)
        if (parent) {
          parent.children.push(node)
        } else {
          roots.push(node)
        }
      }
    })

    return roots
  }

  mapToDTO(menu: any): MenuResponse {
    return {
      id: menu.id,
      menuName: menu.menuName,
      parentId: menu.parentId,
      orderNum: menu.orderNum,
      path: menu.path,
      component: menu.component,
      query: menu.query,
      isFrame: menu.isFrame,
      isCache: menu.isCache,
      menuType: menu.menuType,
      visible: menu.visible,
      status: menu.status,
      perms: menu.perms,
      icon: menu.icon,
      remark: menu.remark ?? null,
      createTime: menu.createTime,
      updateTime: menu.updateTime
    }
  }
}
