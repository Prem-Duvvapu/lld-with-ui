package com.lld.learning.examples.processthreads;

public record ProcessReport(int baseline, int afterThreads, boolean sameObject,
                            boolean threadSamePid, int childOneBefore, int childOneAfter,
                            int childTwoBefore, int childTwoAfter, boolean childrenDifferentFromParent,
                            int parentAfterChildren, boolean workersStopped, boolean childrenStopped) {}
