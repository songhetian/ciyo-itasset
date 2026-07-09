package com.ciyocloud.itam.service.base;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ciyocloud.common.entity.SysBaseEntity;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.event.AssetChangedEvent;
import com.ciyocloud.itam.util.AssetCodeUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;

import java.io.Serializable;
import java.util.Collection;

/**
 * 资产服务基础抽象类
 *
 * <p>封装了设备/配件共有的 CRUD 生命周期逻辑：
 * <ul>
 *   <li>save: 编码自动生成或查重</li>
 *   <li>updateById: 编码查重</li>
 *   <li>removeById: 事件通知</li>
 *   <li>removeWithStats: 批量事件通知</li>
 * </ul>
 *
 * <p>子类只需提供 {@link AssetType}、编码字段名（列名）、分类ID来源和查重错误消息。
 *
 * @param <M> Mapper 类型
 * @param <T> 实体类型
 */
public abstract class BaseAssetService<M extends BaseMapper<T>, T extends SysBaseEntity> extends BaseServiceImpl<M, T> {

    @Autowired
    protected AssetCodeUtils assetCodeUtils;

    @Autowired
    protected ApplicationEventPublisher eventPublisher;

    /**
     * 子类返回资产类型枚举
     */
    protected abstract AssetType getAssetType();

    /**
     * 子类返回编码字段的数据库列名（如 "device_no"、"asset_number"）。
     * 返回 null 表示该资产类型不生成编码（如软件授权）。
     */
    protected abstract String getCodeFieldName();

    /**
     * 子类返回用于生成编码的分类ID。
     * 返回 null 表示不需要生成编码。
     */
    protected abstract Long getCategoryId(T entity);

    /**
     * 子类返回编码查重时的错误消息
     */
    protected abstract String getDuplicateCodeErrorMessage();

    @Override
    public boolean save(T entity) {
        String codeField = getCodeFieldName();
        if (codeField != null) {
            String code = getPropertyValue(entity, codeField);
            if (StrUtil.isBlank(code)) {
                Long categoryId = getCategoryId(entity);
                String generatedCode = assetCodeUtils.generateFormatted(categoryId);
                setPropertyValue(entity, codeField, generatedCode);
            } else {
                checkDuplicateCode(entity, codeField, code);
            }
        }

        boolean result = super.save(entity);
        if (result && entity.getId() != null) {
            publishAssetChanged(entity.getId(), AssetChangedEvent.ChangeType.SAVE);
        }
        return result;
    }

    @Override
    public boolean updateById(T entity) {
        String codeField = getCodeFieldName();
        if (codeField != null) {
            String code = getPropertyValue(entity, codeField);
            if (StrUtil.isNotBlank(code)) {
                checkDuplicateCode(entity, codeField, code);
            }
        }

        boolean result = super.updateById(entity);
        if (result && entity.getId() != null) {
            publishAssetChanged(entity.getId(), AssetChangedEvent.ChangeType.UPDATE);
        }
        return result;
    }

    @Override
    public boolean removeById(Serializable id) {
        boolean result = super.removeById(id);
        if (result) {
            publishAssetChanged((Long) id, AssetChangedEvent.ChangeType.DELETE);
        }
        return result;
    }

    /**
     * 批量删除并同步统计数据的模板方法。
     * 子类的 removeXxxByIds 方法应委托给此方法。
     */
    protected boolean removeWithStats(Collection<? extends Serializable> ids) {
        boolean result = super.removeByIds(ids);
        if (result) {
            for (Serializable id : ids) {
                publishAssetChanged((Long) id, AssetChangedEvent.ChangeType.DELETE);
            }
        }
        return result;
    }

    private void publishAssetChanged(Long assetId, AssetChangedEvent.ChangeType changeType) {
        eventPublisher.publishEvent(new AssetChangedEvent(getAssetType(), assetId, changeType));
    }

    private void checkDuplicateCode(T entity, String codeField, String code) {
        long count = count(new QueryWrapper<T>()
                .eq(codeField, code)
                .ne(entity.getId() != null, "id", entity.getId()));
        if (count > 0) {
            throw new BusinessException(getDuplicateCodeErrorMessage());
        }
    }

    private String getPropertyValue(T entity, String columnName) {
        String propertyName = StrUtil.toCamelCase(columnName);
        Object value = BeanUtil.getProperty(entity, propertyName);
        return value == null ? null : value.toString();
    }

    private void setPropertyValue(T entity, String columnName, String value) {
        String propertyName = StrUtil.toCamelCase(columnName);
        BeanUtil.setProperty(entity, propertyName, value);
    }
}
