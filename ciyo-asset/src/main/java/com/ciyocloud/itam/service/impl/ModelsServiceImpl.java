package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.ObjectUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.mybatis.service.BaseServiceImpl;
import com.ciyocloud.common.sse.util.SseAsyncProcessUtils;
import com.ciyocloud.excel.util.ExcelUtils;
import com.ciyocloud.itam.entity.ModelsEntity;
import com.ciyocloud.itam.listener.ModelsImportListener;
import com.ciyocloud.itam.mapper.ModelsMapper;
import com.ciyocloud.itam.service.ModelsService;
import com.ciyocloud.itam.vo.ModelsVO;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.util.List;

/**
 * 型号Service业务层处理
 *
 * @author codeck
 * @since 2026-01-01
 */
@Slf4j
@Service
public class ModelsServiceImpl extends BaseServiceImpl<ModelsMapper, ModelsEntity> implements ModelsService {

    @Override
    public Page<ModelsVO> selectPageVo(IPage<ModelsVO> page, Wrapper<ModelsEntity> queryWrapper) {
        return baseMapper.selectPageVo(page, queryWrapper);
    }

    @Override
    public Page<ModelsVO> selectPageVo(IPage<ModelsVO> page, ModelsEntity models) {
        return baseMapper.selectPageVo(page, buildQueryWrapper(models));
    }

    @Override
    public List<ModelsVO> selectListVo(Wrapper<ModelsEntity> queryWrapper) {
        return baseMapper.selectListVo(queryWrapper);
    }

    @Override
    public List<ModelsVO> selectListVo(ModelsEntity models) {
        return baseMapper.selectListVo(buildQueryWrapper(models));
    }

    /**
     * 构建查询条件（支持关联表查询）
     *
     * @param modelsEntity 查询参数实体
     * @return QueryWrapper
     */
    public QueryWrapper<ModelsEntity> buildQueryWrapper(ModelsEntity modelsEntity) {
        QueryWrapper<ModelsEntity> wrapper = new QueryWrapper<>();

        if (ObjectUtil.isNull(modelsEntity)) {
            wrapper.orderByDesc("t1.create_time");
            return wrapper;
        }

        if (StrUtil.isNotBlank(modelsEntity.getName())) {
            wrapper.like("t1.name", modelsEntity.getName());
        }

        if (StrUtil.isNotBlank(modelsEntity.getModelNumber())) {
            wrapper.like("t1.model_number", modelsEntity.getModelNumber());
        }

        if (ObjectUtil.isNotNull(modelsEntity.getCategoryId())) {
            wrapper.eq("t1.category_id", modelsEntity.getCategoryId());
        }

        wrapper.eq("t1.deleted", 0);
        wrapper.orderByDesc("t1.create_time");

        return wrapper;
    }

    /**
     * 获取排序字段（处理表别名）
     */
    private String getSortColumn(String column) {
        String underlineColumn = StrUtil.toUnderlineCase(column);

        if ("category_name".equals(underlineColumn)) {
            return "t2.name";
        }

        return "t1." + underlineColumn;
    }

    @Override
    public void importData(InputStream inputStream, String originalFilename, String progressKey, Long userId) {
        try {
            log.info("开始导入型号数据，progressKey: {}, userId: {}, 文件名: {}", progressKey, userId, originalFilename);

            // 初始化进度
            SseAsyncProcessUtils.setTips("正在解析Excel文件...");

            // 创建支持SSE进度推送的导入监听器
            ModelsImportListener listener = new ModelsImportListener(progressKey, userId);
            // 更新进度：开始导入
            SseAsyncProcessUtils.setProcess(0, "开始导入型号数据...");
            //执行导入
            ExcelUtils.importExcel(inputStream, ModelsVO.class, listener);
        } catch (Exception e) {
            log.error("型号数据导入失败，progressKey: {}, 错误: {}", progressKey, e.getMessage(), e);
            SseAsyncProcessUtils.setError("导入失败: " + e.getMessage());
            throw e;
        }
    }

    @Override
    public List<ModelsVO> listByCategory(Long categoryId) {
        ModelsEntity models = new ModelsEntity();
        models.setCategoryId(categoryId);
        return selectListVo(models);
    }
}
