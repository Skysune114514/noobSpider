// pages/article/article.js
const { BrowseHistoryManager } = require('../../utils/storage.js')

Page({
  data: {
    article: {
      title: '',
      author: '',
      datetime: '',
      tag: [],
      content: ''
    }
  },

  onLoad(options) {
    const url = decodeURIComponent(options.id)
    this.loadArticle(url)
  },

  loadArticle(url) {
    wx.showLoading({ title: '加载中...' })
    
    // 首先获取文章基本信息
    wx.request({
      url: 'http://localhost:5000/spiderMain',
      method: 'POST',
      data: { page: 1 },
      success: (res) => {
        if (res.data.data) {
          const article = res.data.data.find(item => item.titleUrl === url)
          if (article) {
            this.setData({ article })
            
            // 添加到浏览历史
            BrowseHistoryManager.addHistory(article)
          }
        }
      }
    })
    
    // 获取文章内容
    wx.request({
      url: 'http://localhost:5000/getSubHtml',
      method: 'POST',
      data: { subUrl: url },
      success: (res) => {
        let content = res.data.subHtml || '内容加载失败'
        
        console.log('获取到的原始内容:', content.substring(0, 200)) // 调试信息
        
        // 处理HTML内容中的图片样式
        content = this.processImageStyles(content)
        
        this.setData({
          'article.content': content
        })
      },
      complete: () => {
        wx.hideLoading()
      }
    })
  },

  // 处理HTML内容中图片的样式
  processImageStyles(htmlContent) {
    if (!htmlContent) return htmlContent
    
    console.log('原始HTML内容:', htmlContent.substring(0, 500)) // 调试：查看原始内容
    
    // 方法1：使用px单位，rich-text更兼容
    let processedContent = htmlContent.replace(
      /<img([^>]*)>/gi,
      '<img$1 style="width: 350px !important; height: auto !important; display: block !important; margin: 10px auto !important; border-radius: 4px !important;" />'
    )
    
    console.log('处理后的HTML内容:', processedContent.substring(0, 500)) // 调试：查看处理后的内容
    console.log('是否包含img标签:', /<img/i.test(htmlContent)) // 调试：检查是否包含img标签
    console.log('处理是否生效:', processedContent !== htmlContent) // 调试：检查处理是否生效
    
    return processedContent
  }
})