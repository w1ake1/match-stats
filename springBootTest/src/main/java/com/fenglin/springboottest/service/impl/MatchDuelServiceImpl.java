package com.fenglin.springboottest.service.impl;

import com.fenglin.springboottest.entity.MatchDuel;
import com.fenglin.springboottest.mapper.MatchDuelMapper;
import com.fenglin.springboottest.service.MatchDuelService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;

@Service
public class MatchDuelServiceImpl extends ServiceImpl<MatchDuelMapper, MatchDuel> implements MatchDuelService {
}
