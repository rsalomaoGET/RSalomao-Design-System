import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Tag, Space, Input, Select, Empty, Badge } from 'antd';
import {
  ReadOutlined,
  SearchOutlined,
  ClockCircleOutlined,
  RiseOutlined,
  FallOutlined,
  MinusOutlined,
  FilterOutlined,
  FireOutlined,
} from '@ant-design/icons';
import { fetchFinancialNews } from '../services/api';
import { timeAgo } from '../utils/format';
import type { NewsArticle } from '../types/market';

const { Title, Text, Paragraph } = Typography;

const CATEGORIES = ['Todas', 'Mercado', 'Economia', 'Cripto', 'Câmbio', 'Empresas', 'Tech', 'Commodities'];

export const News: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Todas');
  const [sentiment, setSentiment] = useState<string>('all');

  useEffect(() => {
    setArticles(fetchFinancialNews());
  }, []);

  const filtered = articles.filter(a => {
    const matchSearch = !search ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'Todas' || a.category === category;
    const matchSentiment = sentiment === 'all' || a.sentiment === sentiment;
    return matchSearch && matchCategory && matchSentiment;
  });

  const sentimentIcon = (s?: string) => {
    if (s === 'positive') return <RiseOutlined style={{ color: '#10b981' }} />;
    if (s === 'negative') return <FallOutlined style={{ color: '#ef4444' }} />;
    return <MinusOutlined style={{ color: '#8391a8' }} />;
  };

  const sentimentColor = (s?: string) => {
    if (s === 'positive') return 'green';
    if (s === 'negative') return 'red';
    return 'default';
  };

  const sentimentLabel = (s?: string) => {
    if (s === 'positive') return 'Positivo';
    if (s === 'negative') return 'Negativo';
    return 'Neutro';
  };

  return (
    <div className="slide-up">
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ color: '#e6edf6', margin: 0 }}>
          <ReadOutlined style={{ marginRight: 8 }} />
          Notícias & Análises
        </Title>
        <Text style={{ color: '#8391a8' }}>Acompanhe as últimas notícias dos mercados financeiros</Text>
      </div>

      {/* Filters */}
      <Card className="rs-glass-card" style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={10}>
            <Input
              prefix={<SearchOutlined style={{ color: '#64748b' }} />}
              placeholder="Buscar notícias..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              allowClear
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid #1e293b', borderRadius: 8 }}
            />
          </Col>
          <Col xs={24} md={8}>
            <Space wrap>
              {CATEGORIES.map(cat => (
                <Tag
                  key={cat}
                  color={category === cat ? 'cyan' : undefined}
                  style={{
                    cursor: 'pointer',
                    background: category === cat ? undefined : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${category === cat ? '#2dd4bf' : '#1e293b'}`,
                  }}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </Tag>
              ))}
            </Space>
          </Col>
          <Col xs={24} md={6}>
            <Select
              value={sentiment}
              onChange={setSentiment}
              style={{ width: '100%' }}
              options={[
                { value: 'all', label: 'Todos os sentimentos' },
                { value: 'positive', label: 'Positivo' },
                { value: 'negative', label: 'Negativo' },
                { value: 'neutral', label: 'Neutro' },
              ]}
            />
          </Col>
        </Row>
      </Card>

      {/* Sentiment Summary */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={8}>
          <Card className="rs-glass-card" size="small" style={{ textAlign: 'center' }}>
            <RiseOutlined style={{ color: '#10b981', fontSize: 20 }} />
            <div style={{ color: '#10b981', fontSize: 20, fontWeight: 700 }}>
              {articles.filter(a => a.sentiment === 'positive').length}
            </div>
            <Text style={{ color: '#8391a8', fontSize: 12 }}>Positivas</Text>
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="rs-glass-card" size="small" style={{ textAlign: 'center' }}>
            <MinusOutlined style={{ color: '#8391a8', fontSize: 20 }} />
            <div style={{ color: '#8391a8', fontSize: 20, fontWeight: 700 }}>
              {articles.filter(a => a.sentiment === 'neutral').length}
            </div>
            <Text style={{ color: '#8391a8', fontSize: 12 }}>Neutras</Text>
          </Card>
        </Col>
        <Col xs={8}>
          <Card className="rs-glass-card" size="small" style={{ textAlign: 'center' }}>
            <FallOutlined style={{ color: '#ef4444', fontSize: 20 }} />
            <div style={{ color: '#ef4444', fontSize: 20, fontWeight: 700 }}>
              {articles.filter(a => a.sentiment === 'negative').length}
            </div>
            <Text style={{ color: '#8391a8', fontSize: 12 }}>Negativas</Text>
          </Card>
        </Col>
      </Row>

      {/* News List */}
      {filtered.length === 0 ? (
        <Card className="rs-glass-card">
          <Empty
            description={<Text style={{ color: '#8391a8' }}>Nenhuma notícia encontrada</Text>}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </Card>
      ) : (
        <Row gutter={[16, 16]}>
          {/* Featured Article */}
          {filtered[0] && (
            <Col span={24}>
              <Card
                className="rs-glass-card"
                style={{ borderLeft: '3px solid #2dd4bf' }}
              >
                <Row gutter={16}>
                  <Col span={24}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Space>
                        <FireOutlined style={{ color: '#f59e0b' }} />
                        <Tag color="cyan">Destaque</Tag>
                        <Tag color={sentimentColor(filtered[0].sentiment)}>
                          {sentimentIcon(filtered[0].sentiment)} {sentimentLabel(filtered[0].sentiment)}
                        </Tag>
                        <Tag>{filtered[0].category}</Tag>
                      </Space>
                      <Text style={{ color: '#64748b', fontSize: 12 }}>
                        <ClockCircleOutlined /> {timeAgo(filtered[0].publishedAt)}
                      </Text>
                    </div>
                    <Title level={4} style={{ color: '#e6edf6', marginBottom: 8 }}>
                      {filtered[0].title}
                    </Title>
                    <Paragraph style={{ color: '#8391a8', marginBottom: 8 }}>
                      {filtered[0].description}
                    </Paragraph>
                    <Space>
                      <Text style={{ color: '#64748b', fontSize: 12 }}>{filtered[0].source}</Text>
                      {filtered[0].relatedSymbols?.map(s => (
                        <Tag key={s} color="blue" style={{ fontSize: 10 }}>{s}</Tag>
                      ))}
                    </Space>
                  </Col>
                </Row>
              </Card>
            </Col>
          )}

          {/* Other Articles */}
          {filtered.slice(1).map(article => (
            <Col xs={24} md={12} lg={8} key={article.id}>
              <Card className="rs-glass-card" style={{ height: '100%' }} hoverable>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <Space size={4}>
                    <Tag color={sentimentColor(article.sentiment)} style={{ fontSize: 10 }}>
                      {sentimentIcon(article.sentiment)} {sentimentLabel(article.sentiment)}
                    </Tag>
                    <Tag style={{ fontSize: 10 }}>{article.category}</Tag>
                  </Space>
                </div>
                <Text strong style={{ color: '#e6edf6', fontSize: 14, display: 'block', marginBottom: 8, lineHeight: 1.4 }}>
                  {article.title}
                </Text>
                <Paragraph style={{ color: '#8391a8', fontSize: 12, marginBottom: 8 }} ellipsis={{ rows: 2 }}>
                  {article.description}
                </Paragraph>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={{ color: '#64748b', fontSize: 11 }}>{article.source}</Text>
                  <Text style={{ color: '#64748b', fontSize: 11 }}>
                    <ClockCircleOutlined /> {timeAgo(article.publishedAt)}
                  </Text>
                </div>
                {article.relatedSymbols && article.relatedSymbols.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    {article.relatedSymbols.map(s => (
                      <Tag key={s} color="blue" style={{ fontSize: 10 }}>{s}</Tag>
                    ))}
                  </div>
                )}
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
};
