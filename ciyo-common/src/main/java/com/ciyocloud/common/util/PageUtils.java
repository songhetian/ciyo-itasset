package com.ciyocloud.common.util;

import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.common.entity.vo.PageResultVO;
import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.StrUtil;

import java.util.List;
import java.util.Map;

public final class PageUtils {

    private PageUtils() {
    }

    public static <T> PageResultVO<T> toPageResult(Page<T> mpPage) {
        return new PageResultVO<>(mpPage);
    }

    public static <T, V> PageResultVO<V> toPageResult(Page<T> mpPage, List<V> records) {
        PageResultVO<V> result = new PageResultVO<>();
        result.setTotal(mpPage.getTotal());
        result.setRecords(records);
        result.setSize(mpPage.getSize());
        result.setCurrent(mpPage.getCurrent());
        return result;
    }

    public static <T> PageResultVO<T> toPageResult(IPage<T> page) {
        PageResultVO<T> result = new PageResultVO<>();
        result.setTotal(page.getTotal());
        result.setRecords(page.getRecords());
        result.setSize(page.getSize());
        result.setCurrent(page.getCurrent());
        return result;
    }

    public static <T> QueryWrapper<T> buildQuery(T query) {
        return QueryWrapperUtils.toSimpleQuery(query);
    }

    public static <T> Page<T> toMpPage(PageRequest pageRequest) {
        return pageRequest.toMpPage();
    }

    public static <T> Page<T> toMpPage(int current, int size) {
        return new Page<>(current, size);
    }

    public static <T> Page<T> emptyPage() {
        return new Page<>(1, 10);
    }

    public static <T> PageResultVO<T> emptyResult() {
        PageResultVO<T> result = new PageResultVO<>();
        result.setTotal(0L);
        result.setRecords(java.util.Collections.emptyList());
        result.setSize(10);
        result.setCurrent(1);
        return result;
    }
}
