/* Chương trình SUID có lỗi CỐ Ý, dùng cho lab. Không dùng ở nơi khác. */
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int main(void) {
    setresuid(0, 0, 0);
    puts("== Bao cao dung luong o dia ==");
    fflush(stdout);
    return system("df -h /");   /* gọi df không có đường dẫn tuyệt đối */
}
