package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.StatItem;
import com.fenglin.springboottest.mapper.StatItemMapper;
import com.fenglin.springboottest.service.StatItemService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class StatItemServiceImpl extends ServiceImpl<StatItemMapper, StatItem> implements StatItemService {
}
