package com.ciyocloud.itam.util;

import cn.hutool.core.date.DateUtil;
import cn.hutool.core.util.RandomUtil;
import cn.hutool.core.util.StrUtil;
import com.ciyocloud.common.exception.BusinessException;
import com.ciyocloud.common.util.RedisUtils;
import com.ciyocloud.itam.entity.CategoriesEntity;
import com.ciyocloud.itam.enums.AssetCodeMode;
import com.ciyocloud.itam.service.CategoriesService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Date;

@Component
@RequiredArgsConstructor
public class AssetCodeUtils {

    private static final String REDIS_KEY_PREFIX = "itam:asset_code:";
    private static final String LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    public static final String PREFIX_DEVICE = "DEV";
    public static final String PREFIX_ACCESSORY = "ACC";
    public static final String PREFIX_APPLICATION = "REQ";
    public static final String PREFIX_FAULT = "FLT";
    public static final String PREFIX_REPAIR = "MRP";
    public static final String PREFIX_INVENTORY = "STK";

    private final CategoriesService categoriesService;
    private final RedisUtils redisUtils;

    public String generate(Long categoryId, AssetCodeMode mode, Integer length) {
        CategoriesEntity category = categoriesService.getById(categoryId);
        if (category == null || StrUtil.isBlank(category.getCode())) {
            throw new BusinessException("分类不存在或未配置分类编码");
        }
        return generate(category.getCode(), mode, length);
    }

    public String generate(String categoryCode, AssetCodeMode mode, Integer length) {
        if (StrUtil.isBlank(categoryCode)) {
            throw new BusinessException("分类编码不能为空");
        }

        if (AssetCodeMode.TIMESTAMP.equals(mode)) {
            return categoryCode + DateUtil.format(new Date(), "yyyyMMddHHmmssSSS");
        } else {
            String key = REDIS_KEY_PREFIX + categoryCode;
            long sequence = redisUtils.incr(key, 1);
            int seqLength = length != null ? length : 6;
            return categoryCode + StrUtil.fillBefore(String.valueOf(sequence), '0', seqLength);
        }
    }

    public String generate(Long categoryId) {
        return generate(categoryId, AssetCodeMode.TIMESTAMP, 6);
    }

    /**
     * 生成指定前缀的自动编号，格式：前缀-日期-随机字母-序列号
     * 示例：DEV-20260707-ABC-0001
     *
     * @param prefix 前缀（如 DEV、ACC、REQ、STK、MRP）
     * @return 自动编号
     */
    public String generateWithFormat(String prefix) {
        String dateStr = DateUtil.format(new Date(), "yyyyMMdd");
        String randomLetters = RandomUtil.randomString(LETTERS, 3);
        String key = REDIS_KEY_PREFIX + prefix;
        long sequence = redisUtils.incr(key, 1);
        return String.format("%s-%s-%s-%04d", prefix, dateStr, randomLetters, sequence);
    }

    /**
     * 根据分类ID生成带格式的编号
     *
     * @param categoryId 分类ID
     * @return 自动编号
     */
    public String generateFormatted(Long categoryId) {
        CategoriesEntity category = categoriesService.getById(categoryId);
        if (category == null || StrUtil.isBlank(category.getCode())) {
            throw new RuntimeException("分类不存在或未配置分类编码");
        }
        return generateWithFormat(category.getCode());
    }

    /**
     * 生成指定前缀的编号，可自定义随机字母长度和序列号长度
     *
     * @param prefix         前缀
     * @param randomLength   随机字母长度
     * @param sequenceLength 序列号长度
     * @return 自动编号
     */
    public String generateWithFormat(String prefix, int randomLength, int sequenceLength) {
        String dateStr = DateUtil.format(new Date(), "yyyyMMdd");
        String randomLetters = RandomUtil.randomString(LETTERS, randomLength);
        String key = REDIS_KEY_PREFIX + prefix;
        long sequence = redisUtils.incr(key, 1);
        String sequenceFormat = "%0" + sequenceLength + "d";
        return String.format("%s-%s-%s-" + sequenceFormat, prefix, dateStr, randomLetters, sequence);
    }
}