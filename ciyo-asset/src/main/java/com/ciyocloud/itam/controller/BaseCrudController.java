package com.ciyocloud.itam.controller;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import com.ciyocloud.common.mybatis.service.BaseService;
import cn.dev33.satoken.stp.StpUtil;
import com.ciyocloud.common.util.QueryWrapperUtils;
import com.ciyocloud.common.util.Result;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;

/**
 * CRUD Controller 基类
 * 
 * 提供默认的 CRUD 端点实现，子类继承并指定泛型参数。
 * 
 * @param <T> 实体类型
 * @param <S> 服务类型
 * @param <V> VO 类型（暂时用 Entity 代替）
 */
public abstract class BaseCrudController<T, S extends BaseService<T>, V> {

    /**
     * 获取权限前缀，如 "itam:suppliers"
     * 子类需要实现此方法，基类会自动拼接 ":page/:add/:delete" 等
     */
    protected abstract String getPermissionPrefix();

    /**
     * 获取服务实例，子类需要实现
     */
    protected abstract S getService();

    /**
     * 查询分页列表
     */
    @GetMapping("/page")
    public Result<PageResultVO<T>> queryPage(PageRequest page, T query) {
        StpUtil.checkPermission(getPermissionPrefix() + ":page");
        Page<T> mpPage = getService().page(page.toMpPage(), QueryWrapperUtils.toSimpleQuery(query));
        return Result.success(new PageResultVO<>(mpPage));
    }

    /**
     * 查询列表
     */
    @GetMapping("/list")
    public Result<java.util.List<T>> list(T query) {
        StpUtil.checkPermission(getPermissionPrefix() + ":list");
        java.util.List<T> list = getService().list(QueryWrapperUtils.toSimpleQuery(query));
        return Result.success(list);
    }

    /**
     * 根据ID获取详情
     */
    @GetMapping("/{id}")
    public Result<T> getInfo(Long id) {
        StpUtil.checkPermission(getPermissionPrefix() + ":query");
        T entity = getService().getById(id);
        return Result.success(entity);
    }

    /**
     * 新增
     */
    @PostMapping("/add")
    public Result<Boolean> add(T entity) {
        StpUtil.checkPermission(getPermissionPrefix() + ":add");
        boolean success = getService().save(entity);
        return Result.success(success);
    }

    /**
     * 更新
     */
    @PostMapping("/update")
    public Result<Boolean> update(T entity) {
        StpUtil.checkPermission(getPermissionPrefix() + ":update");
        boolean success = getService().updateById(entity);
        return Result.success(success);
    }

    /**
     * 批量删除
     */
    @PostMapping("/delete/{ids}")
    public Result<Boolean> delete(java.util.List<Long> ids) {
        StpUtil.checkPermission(getPermissionPrefix() + ":delete");
        boolean success = getService().removeByIds(ids);
        return Result.success(success);
    }
}