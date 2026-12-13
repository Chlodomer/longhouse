// Offline renderer for Apple silicon. Each frame is written to stdout as raw RGBA.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#include <vector>
#include <cstdio>
using namespace std;
int main(int argc,char**argv) { @autoreleasepool {
    if(argc!=6){fprintf(stderr,"render scene.bin shader.metal width height samples < cameras.txt\n");return 1;}
    auto device=MTLCreateSystemDefaultDevice();
    if(!device.supportsRaytracing) return 2;
    NSError *err=nil;
    auto source=[NSString stringWithContentsOfFile:@(argv[2]) encoding:NSUTF8StringEncoding error:&err];
    auto lib=[device newLibraryWithSource:source options:nil error:&err];
    if(!lib){NSLog(@"%@",err);return 3;}
    auto pipe=[device newComputePipelineStateWithFunction:[lib newFunctionWithName:@"film"] error:&err];
    if(!pipe){NSLog(@"%@",err);return 4;}
    auto filter=[device newComputePipelineStateWithFunction:[lib newFunctionWithName:@"finish"] error:&err];
    auto data=[NSData dataWithContentsOfFile:@(argv[1])];
    auto vertices=[device newBufferWithBytes:data.bytes length:data.length options:MTLResourceStorageModeShared];
    auto geom=[MTLAccelerationStructureTriangleGeometryDescriptor descriptor];
    geom.vertexBuffer=vertices;geom.vertexStride=16;geom.triangleCount=data.length/48;geom.opaque=true;
    auto desc=[MTLPrimitiveAccelerationStructureDescriptor descriptor];
    desc.geometryDescriptors=@[geom];
    auto sizes=[device accelerationStructureSizesWithDescriptor:desc];
    auto accel=[device newAccelerationStructureWithSize:sizes.accelerationStructureSize];
    auto scratch=[device newBufferWithLength:sizes.buildScratchBufferSize options:MTLResourceStorageModePrivate];
    auto queue=[device newCommandQueue];
    auto cmd=[queue commandBuffer];
    auto build=[cmd accelerationStructureCommandEncoder];
    [build buildAccelerationStructure:accel descriptor:desc scratchBuffer:scratch scratchBufferOffset:0];
    [build endEncoding];[cmd commit];[cmd waitUntilCompleted];
    if(cmd.error){NSLog(@"%@",cmd.error);return 5;}
    int w=atoi(argv[3]),h=atoi(argv[4]),spp=atoi(argv[5]);
    auto out=[device newBufferWithLength:w*h*4 options:MTLResourceStorageModeShared];
    auto temp=[device newBufferWithLength:w*h*8 options:MTLResourceStorageModePrivate];
    float cam[20]={};cam[16]=w;cam[17]=h;cam[18]=spp;
    double start=CFAbsoluteTimeGetCurrent();
    for(int i=0;;i++){@autoreleasepool{
        for(int j=0;j<15;j++)if(scanf("%f",&cam[j])!=1)return 0;
        auto cb=[queue commandBuffer];
        auto enc=[cb computeCommandEncoder];
        [enc setComputePipelineState:pipe];
        [enc setAccelerationStructure:accel atBufferIndex:0];
        [enc setBuffer:vertices offset:0 atIndex:1];
        [enc setBuffer:temp offset:0 atIndex:2];
        [enc setBytes:cam length:sizeof(cam) atIndex:3];
        [enc dispatchThreads:MTLSizeMake(w,h,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];
        [enc endEncoding];
        enc=[cb computeCommandEncoder];[enc setComputePipelineState:filter];
        [enc setBuffer:temp offset:0 atIndex:0];[enc setBuffer:out offset:0 atIndex:1];
        [enc setBytes:cam length:sizeof(cam) atIndex:2];
        [enc dispatchThreads:MTLSizeMake(w,h,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];
        [enc endEncoding];[cb commit];[cb waitUntilCompleted];
        if(cb.error){NSLog(@"%@",cb.error);return 6;}
        fwrite(out.contents,1,w*h*4,stdout);
        if(i%12==0)fprintf(stderr,"frame %d at %.2fs, elapsed %.2fs\n",i,cam[3],CFAbsoluteTimeGetCurrent()-start);
    }}
}}
