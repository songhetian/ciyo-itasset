package com.ciyocloud.itam.service.impl;

import cn.hutool.core.util.ObjectUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.ciyocloud.common.entity.request.PageRequest;
import com.ciyocloud.excel.util.ExcelUtils;
import com.ciyocloud.common.sse.util.SseAsyncProcessUtils;
import com.ciyocloud.itam.entity.AccessoriesEntity;
import com.ciyocloud.itam.enums.AssetType;
import com.ciyocloud.itam.listener.AccessoriesImportListener;
import com.ciyocloud.itam.mapper.AccessoriesMapper;
import com.ciyocloud.itam.req.AccessoriesPageReq;
import com.ciyocloud.itam.service.AccessoriesService;
import com.ciyocloud.itam.service.base.BaseAssetService;
import com.ciyocloud.itam.vo.AccessoriesVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 配件Service业务层处理
 *
 * @author codeck
 * @since 2025-12-29 20:10:26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccessoriesServiceImpl extends BaseAssetService<AccessoriesMapper, AccessoriesEntity> implements AccessoriesService {

    @Override
    protected AssetType getAssetType() {
        return AssetType.ACCESSORY;
    }

    @Override
    protected String getCodeFieldName() {
        return "asset_number";
    }

    @Override
    protected Long getCategoryId(AccessoriesEntity entity) {
        return entity.getCategoryId();
    }

    @Override
    protected String getDuplicateCodeErrorMessage() {
        return "资产编号已存在";
    }

    @Override
    public Page<AccessoriesVO> queryPage(PageRequest pageReq, AccessoriesPageReq req) {
        QueryWrapper<AccessoriesEntity> wrapper = new QueryWrapper<>();
        wrapper.eq("t1.deleted", 0);
        wrapper.like(StrUtil.isNotBlank(req.getName()), "t1.name", req.getName());
        wrapper.eq(ObjectUtil.isNotNull(req.getBrandId()), "t1.brand_id", req.getBrandId());
        wrapper.like(StrUtil.isNotBlank(req.getAssetTag()), "t1.asset_number", req.getAssetTag());
        wrapper.eq(ObjectUtil.isNotNull(req.getCategoryId()), "t1.category_id", req.getCategoryId());

        wrapper.orderByDesc("t1.create_time");

        return baseMapper.selectPageVo(pageReq.toMpPage(), wrapper);
    }

    @Override
    public Page<AccessoriesVO> queryPageVo(Page<AccessoriesEntity> page, Wrapper<AccessoriesEntity> queryWrapper) {
        Page<AccessoriesVO> voPage = new Page<>(page.getCurrent(), page.getSize());
        return baseMapper.selectPageVo(voPage, queryWrapper);
    }

    @Override
    public List<AccessoriesVO> queryListVo(Wrapper<AccessoriesEntity> queryWrapper) {
        return baseMapper.selectListVo(queryWrapper);
    }

    @Override
    public Map<String, Object> getSummaryStats() {
        LocalDate now = LocalDate.now();
        LocalDate soonDate = now.plusDays(30);
        return baseMapper.selectSummaryStats(now, soonDate);
    }

    @Override
    public boolean removeAccessoriesByIds(List<Long> ids) {
        return removeWithStats(ids);
    }

    @Override
    public void importData(InputStream inputStream, String originalFilename, String progressKey, Long userId) {
        try {
            log.info("开始导入配件数据，progressKey: {}, userId: {}, 文件名: {}", progressKey, userId, originalFilename);

            // 初始化进度
            SseAsyncProcessUtils.setTips("正在解析Excel文件...");

            // 创建支持SSE进度推送的导入监听器
            AccessoriesImportListener listener = new AccessoriesImportListener(progressKey, userId);
            // 更新进度：开始导入
            SseAsyncProcessUtils.setProcess(0, "开始导入配件数据...");
            //执行导入
            ExcelUtils.importExcel(inputStream, AccessoriesVO.class, listener);
        } catch (Exception e) {
            log.error("配件数据导入失败，progressKey: {}, 错误: {}", progressKey, e.getMessage(), e);
            SseAsyncProcessUtils.setError("导入失败: " + e.getMessage());
            throw e;
        }
    }

    @Override
    public Long sumQuantity() {
        QueryWrapper<AccessoriesEntity> query = new QueryWrapper<>();
        query.select("COALESCE(SUM(quantity), 0) as total").eq("deleted", 0);
        List<Map<String, Object>> result = baseMapper.selectMaps(query);
        if (result == null || result.isEmpty()) {
            return 0L;
        }
        Object total = result.get(0).get("total");
        return total != null ? Long.parseLong(total.toString()) : 0L;
    }

}
